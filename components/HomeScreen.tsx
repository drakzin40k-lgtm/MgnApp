
import React, { useState, useEffect, useCallback } from 'react';
import { User, Message } from '../types';
import { getRemoteMessages, getRemoteUsers } from '../lib/storage';
import { VerifiedBadge } from './VerifiedBadge';
import { supabase } from '../lib/supabase';

interface HomeScreenProps {
  currentUser: User;
  onOpenChat: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({ currentUser, onOpenChat }) => {
  const [lastMessage, setLastMessage] = useState<Message | null>(null);
  const [otherUser, setOtherUser] = useState<User | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [messages, users] = await Promise.all([
        getRemoteMessages(),
        getRemoteUsers()
      ]);
      const other = Object.values(users).find(u => u.id !== currentUser.id);
      if (other) setOtherUser(other);
      if (messages.length > 0) {
        setLastMessage(messages[messages.length - 1]);
      }
      setIsConnected(true);
    } catch (e) {
      console.error("Connection sync failed");
      setIsConnected(false);
    }
  }, [currentUser.id]);

  useEffect(() => {
    loadData();
    
    const channel = supabase
      .channel('home_sync')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'messages' }, () => {
        loadData();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'users' }, () => {
        loadData();
      })
      .subscribe((status) => {
        setIsConnected(status === 'SUBSCRIBED');
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [loadData]);

  return (
    <div className="flex flex-col h-full bg-black animate-in fade-in duration-300">
      <div className="px-4 pt-12 pb-2">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-2">
            <button className="text-blue-500 font-medium">Editar</button>
            <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]' : 'bg-red-500'} transition-all`} />
            <span className="text-[10px] text-gray-600 font-bold uppercase tracking-tighter">
              {isConnected ? 'Sincronizado' : 'Offline'}
            </span>
          </div>
          <button className="text-blue-500">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>
        </div>
        <h1 className="text-3xl font-bold mb-4">Conversas</h1>
        
        <div className="bg-[#1c1c1c] rounded-xl p-2 flex items-center gap-2 mb-4 border border-gray-800/50">
          <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input 
            type="text" 
            placeholder="Buscar" 
            className="bg-transparent border-none text-sm focus:ring-0 text-white w-full"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {otherUser ? (
          <button 
            onClick={onOpenChat}
            className="w-full flex items-center gap-3 px-4 py-3 active:bg-gray-900 transition-colors border-b border-gray-900/50 group"
          >
            <div className="relative">
                <img src={otherUser.avatar} className="w-14 h-14 rounded-full object-cover border border-gray-800" />
                <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 border-2 border-black rounded-full" />
            </div>
            <div className="flex-1 flex flex-col items-start overflow-hidden">
              <div className="w-full flex justify-between items-center">
                <div className="flex items-center gap-1">
                  <span className="font-bold text-[16px] group-active:text-blue-400 transition-colors">{otherUser.name}</span>
                  {otherUser.verified && <VerifiedBadge size={12} />}
                </div>
                <span className="text-xs text-gray-500">
                  {lastMessage ? new Date(lastMessage.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                </span>
              </div>
              <p className="text-sm text-gray-500 truncate w-full text-left">
                {lastMessage ? (
                  lastMessage.type === 'text' ? lastMessage.content : 
                  lastMessage.type === 'image' ? '📷 Foto' :
                  lastMessage.type === 'video' ? '🎥 Vídeo' :
                  lastMessage.type === 'audio' ? '🎤 Áudio' : '📎 Arquivo'
                ) : 'Inicie uma conversa privada.'}
              </p>
            </div>
          </button>
        ) : (
            <div className="flex flex-col items-center justify-center h-40 opacity-20">
                <p className="text-sm">Carregando administradores...</p>
            </div>
        )}
      </div>
    </div>
  );
};
