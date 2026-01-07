
import React from 'react';
import { User } from '../types';
import { VerifiedBadge } from './VerifiedBadge';

interface FriendProfileScreenProps {
  friend: User;
  onClose: () => void;
}

export const FriendProfileScreen: React.FC<FriendProfileScreenProps> = ({ friend, onClose }) => {
  return (
    <div className="flex flex-col h-full bg-black overflow-y-auto pb-12 animate-in slide-in-from-bottom duration-300 z-50 fixed inset-0">
      {/* Header */}
      <div className="h-14 flex items-center justify-between px-4 sticky top-0 z-30 bg-black/80 backdrop-blur-xl border-b border-gray-900">
        <button onClick={onClose} className="text-blue-500 font-medium">Concluído</button>
        <span className="font-bold text-sm uppercase tracking-widest">Informações</span>
        <div className="w-10" />
      </div>

      {/* Hero Section with Banner */}
      <div className="relative">
        <div className="h-48 w-full bg-gray-900 overflow-hidden relative">
          <img src={friend.banner} className="w-full h-full object-cover opacity-80" alt="Banner" />
        </div>
        
        <div className="absolute -bottom-14 left-1/2 -translate-x-1/2">
          <img 
            src={friend.avatar} 
            className="w-28 h-28 rounded-full border-4 border-black object-cover bg-gray-800 shadow-2xl"
            alt="Avatar"
          />
        </div>
      </div>

      {/* Profile Info */}
      <div className="flex flex-col items-center pt-16 px-6">
        <div className="flex items-center gap-2 mb-1">
          <h2 className="text-2xl font-bold">{friend.name}</h2>
          {friend.verified && <VerifiedBadge size={20} />}
        </div>
        <p className="text-gray-500 mb-6 font-medium">@admin_flink</p>

        <div className="flex gap-8 mb-8 w-full justify-center">
            <div className="flex flex-col items-center gap-2">
                <div className="w-12 h-12 bg-[#1c1c1c] rounded-full flex items-center justify-center text-blue-500 border border-gray-800">
                    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M20.01 15.38c-1.23 0-2.42-.2-3.53-.56a.977.977 0 00-1.01.24l-1.57 1.97c-2.83-1.35-5.48-3.9-6.89-6.83l1.95-1.66c.27-.28.35-.67.24-1.02-3.7-1.11-3.56-2.3-3.56-3.53a1 1 0 00-1-1H3.03a1 1 0 00-1 1C2.03 16.13 7.87 22 15.01 22c.56 0 1-.44 1-1v-4.62c0-.56-.44-1-1-1z"/></svg>
                </div>
                <span className="text-[10px] text-blue-500 uppercase font-bold tracking-tighter">Áudio</span>
            </div>
            <div className="flex flex-col items-center gap-2">
                <div className="w-12 h-12 bg-[#1c1c1c] rounded-full flex items-center justify-center text-blue-500 border border-gray-800">
                    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"/></svg>
                </div>
                <span className="text-[10px] text-blue-500 uppercase font-bold tracking-tighter">Vídeo</span>
            </div>
            <div className="flex flex-col items-center gap-2">
                <div className="w-12 h-12 bg-[#1c1c1c] rounded-full flex items-center justify-center text-blue-500 border border-gray-800">
                    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0016 9.5 6.5 6.5 0 109.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/></svg>
                </div>
                <span className="text-[10px] text-blue-500 uppercase font-bold tracking-tighter">Buscar</span>
            </div>
        </div>
      </div>

      <div className="px-4 space-y-4">
          <div className="bg-[#1c1c1c] rounded-2xl p-4 border border-gray-800">
              <p className="text-[15px]">{friend.bio}</p>
              <p className="text-[11px] text-gray-600 mt-2 font-medium">Membro desde Março de 2024</p>
          </div>

          <div className="bg-[#1c1c1c] rounded-2xl p-4 flex justify-between items-center border border-gray-800">
              <span className="font-medium">Mídia, links e docs</span>
              <div className="flex items-center gap-2">
                  <span className="text-gray-500 text-sm">42</span>
                  <svg className="w-4 h-4 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>
              </div>
          </div>

          <div className="bg-[#1c1c1c] rounded-2xl overflow-hidden divide-y divide-gray-800 border border-gray-800">
              <button className="w-full p-4 flex justify-between items-center text-left active:bg-gray-800 transition-colors">
                  <span className="font-medium">Mensagens favoritas</span>
                  <svg className="w-4 h-4 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>
              </button>
              <button className="w-full p-4 flex justify-between items-center text-left active:bg-gray-800 transition-colors text-red-500">
                  <span className="font-medium">Bloquear {friend.name}</span>
              </button>
              <button className="w-full p-4 flex justify-between items-center text-left active:bg-gray-800 transition-colors text-red-500">
                  <span className="font-medium">Denunciar administrador</span>
              </button>
          </div>
      </div>
    </div>
  );
};
