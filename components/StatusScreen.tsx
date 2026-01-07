
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { User, Status } from '../types';
import { getRemoteStatuses, getRemoteUsers, addStatusRemote } from '../lib/storage';
import { supabase } from '../lib/supabase';

export const StatusScreen: React.FC<{ user: User }> = ({ user }) => {
  const [statuses, setStatuses] = useState<Status[]>([]);
  const [users, setUsers] = useState<Record<string, User>>({});
  const [viewingUserStatuses, setViewingUserStatuses] = useState<Status[] | null>(null);
  const [currentStatusIndex, setCurrentStatusIndex] = useState(0);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadData = async () => {
    const [remoteStatuses, remoteUsers] = await Promise.all([
      getRemoteStatuses(),
      getRemoteUsers()
    ]);
    setStatuses(remoteStatuses);
    setUsers(remoteUsers);
  };

  useEffect(() => {
    loadData();
    
    const channel = supabase
      .channel('status_sync_realtime')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'statuses' }, (payload) => {
        const newStatus: Status = {
          id: payload.new.id,
          userId: payload.new.user_id,
          type: payload.new.type,
          content: payload.new.content,
          timestamp: new Date(payload.new.created_at).getTime()
        };
        setStatuses(prev => [newStatus, ...prev]);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const groupedStatuses = useMemo(() => {
    return statuses.reduce((acc, status) => {
      if (!acc[status.userId]) acc[status.userId] = [];
      acc[status.userId].push(status);
      return acc;
    }, {} as Record<string, Status[]>);
  }, [statuses]);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      alert("Arquivo muito grande. Máximo 5MB.");
      return;
    }

    setUploading(true);
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const result = event.target?.result as string;
        const type: 'image' | 'video' = file.type.startsWith('video/') ? 'video' : 'image';
        
        await addStatusRemote({
          userId: user.id,
          type,
          content: result
        });
        loadData();
      } catch (err) {
        alert("Erro ao postar status.");
      } finally {
        setUploading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const openUserStatus = (userId: string) => {
    const userPosts = groupedStatuses[userId];
    if (userPosts && userPosts.length > 0) {
      setViewingUserStatuses(userPosts);
      setCurrentStatusIndex(0);
    }
  };

  const nextStatus = () => {
    if (!viewingUserStatuses) return;
    if (currentStatusIndex < viewingUserStatuses.length - 1) {
      setCurrentStatusIndex(prev => prev + 1);
    } else {
      setViewingUserStatuses(null);
    }
  };

  useEffect(() => {
    if (viewingUserStatuses) {
      const timer = setTimeout(nextStatus, 5000);
      return () => clearTimeout(timer);
    }
  }, [viewingUserStatuses, currentStatusIndex]);

  const otherAdminIds = Object.keys(groupedStatuses).filter(id => id !== user.id);
  const myPosts = groupedStatuses[user.id] || [];

  return (
    <div className="flex flex-col h-full bg-black animate-in fade-in duration-300 overflow-y-auto pb-24 relative">
      <div className="px-4 pt-12 pb-4">
        <h1 className="text-3xl font-bold mb-6">Status</h1>
        
        {/* Meu Status */}
        <div className="bg-[#1c1c1c] rounded-2xl p-4 flex items-center gap-4 mb-8 border border-gray-800">
          <div 
            className="relative cursor-pointer active:scale-95 transition-transform" 
            onClick={() => myPosts.length > 0 ? openUserStatus(user.id) : fileInputRef.current?.click()}
          >
            <div className={`w-14 h-14 rounded-full p-0.5 border-2 ${myPosts.length > 0 ? 'border-blue-500' : 'border-gray-700'}`}>
              <img 
                src={user.avatar} 
                className="w-full h-full rounded-full object-cover" 
              />
            </div>
            {!myPosts.length && (
              <div className="absolute bottom-0 right-0 bg-blue-500 w-5 h-5 rounded-full flex items-center justify-center border-2 border-[#1c1c1c]">
                <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 4v16m8-8H4"/></svg>
              </div>
            )}
            {uploading && (
              <div className="absolute inset-0 bg-black/60 rounded-full flex items-center justify-center">
                <div className="w-5 h-5 border-2 border-white border-t-transparent animate-spin rounded-full" />
              </div>
            )}
          </div>
          <div className="flex-1" onClick={() => myPosts.length > 0 ? openUserStatus(user.id) : fileInputRef.current?.click()}>
            <p className="font-bold">Meu Status</p>
            <p className="text-gray-500 text-sm">
              {myPosts.length > 0 ? `Tocar para ver (${myPosts.length})` : 'Toque para adicionar'}
            </p>
          </div>
          <button onClick={() => fileInputRef.current?.click()} className="bg-gray-800 p-2 rounded-full text-blue-500">
             <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M12 4v16m8-8H4"/></svg>
          </button>
        </div>

        <p className="text-[12px] text-gray-500 uppercase tracking-widest font-bold mb-4 ml-1">Administradores</p>
        
        <div className="space-y-3">
          {otherAdminIds.length > 0 ? (
            otherAdminIds.map((adminId) => (
              <button 
                key={adminId}
                onClick={() => openUserStatus(adminId)}
                className="w-full bg-[#1c1c1c] rounded-2xl p-4 flex items-center gap-4 border border-gray-800 active:bg-gray-800 transition-colors"
              >
                <div className="w-14 h-14 rounded-full p-0.5 border-2 border-blue-500">
                    <img src={users[adminId]?.avatar} className="w-full h-full rounded-full object-cover" />
                </div>
                <div className="flex-1 text-left">
                    <p className="font-bold text-white">{users[adminId]?.name}</p>
                    <p className="text-gray-500 text-sm">Atualizado há pouco</p>
                </div>
              </button>
            ))
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-center opacity-30">
              <p className="text-sm">Nenhuma atualização de outro administrador</p>
            </div>
          )}
        </div>
      </div>

      {/* Stories Viewer */}
      {viewingUserStatuses && (
        <div className="fixed inset-0 z-[200] bg-black animate-in fade-in duration-300 flex flex-col">
           {/* Progress Bars */}
           <div className="absolute top-0 w-full p-4 z-20 bg-gradient-to-b from-black/80 to-transparent pt-8">
             <div className="flex gap-1 mb-4">
                {viewingUserStatuses.map((_, i) => (
                  <div key={i} className="h-1 flex-1 bg-white/20 rounded-full overflow-hidden">
                    <div 
                      className={`h-full bg-white ${i === currentStatusIndex ? 'animate-[progress_5s_linear_forwards]' : i < currentStatusIndex ? 'w-full' : 'w-0'}`} 
                    />
                  </div>
                ))}
             </div>
             <div className="flex items-center gap-3">
                <img src={users[viewingUserStatuses[currentStatusIndex].userId]?.avatar} className="w-10 h-10 rounded-full border border-white/20" />
                <div className="flex-1">
                  <p className="text-sm font-bold text-white">{users[viewingUserStatuses[currentStatusIndex].userId]?.name}</p>
                  <p className="text-[10px] text-white/60">{new Date(viewingUserStatuses[currentStatusIndex].timestamp).toLocaleTimeString()}</p>
                </div>
                <button 
                  onClick={() => setViewingUserStatuses(null)}
                  className="p-2 bg-black/40 backdrop-blur-md rounded-full text-white"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M6 18L18 6M6 6l12 12"/></svg>
                </button>
             </div>
           </div>

           <div className="w-full h-full flex items-center justify-center bg-zinc-950" onClick={nextStatus}>
              {viewingUserStatuses[currentStatusIndex].type === 'image' ? (
                <img 
                  src={viewingUserStatuses[currentStatusIndex].content} 
                  className="max-w-full max-h-full object-contain" 
                  alt="Status"
                />
              ) : (
                <video 
                  src={viewingUserStatuses[currentStatusIndex].content} 
                  autoPlay 
                  playsInline 
                  className="max-w-full max-h-full" 
                />
              )}
           </div>
        </div>
      )}

      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleUpload} 
        className="hidden" 
        accept="image/*,video/*"
      />
      
      <style>{`
        @keyframes progress {
          from { width: 0; }
          to { width: 100%; }
        }
      `}</style>
    </div>
  );
};
