
import React, { useState, useRef, useEffect } from 'react';
import { User, Message, MessageType } from '../types';
import { MessageBubble } from './MessageBubble';
import { getRemoteMessages, getRemoteUsers, addMessageRemote } from '../lib/storage';
import { VerifiedBadge } from './VerifiedBadge';
import { supabase } from '../lib/supabase';

interface ChatScreenProps {
  currentUser: User;
  onBack: () => void;
  onOpenFriendProfile: () => void;
  onViewMedia: (msg: Message) => void;
}

export const ChatScreen: React.FC<ChatScreenProps> = ({ currentUser, onBack, onOpenFriendProfile, onViewMedia }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [users, setUsers] = useState<Record<string, User>>({});
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [inputText, setInputText] = useState('');

  // Fix: Explicitly cast Object.values to User[] to ensure proper type inference for u and otherUser
  const otherUser = (Object.values(users) as User[]).find(u => u.id !== currentUser.id);

  const loadInitialData = async () => {
    const [remoteMessages, remoteUsers] = await Promise.all([
      getRemoteMessages(),
      getRemoteUsers()
    ]);
    setMessages(remoteMessages);
    setUsers(remoteUsers);
  };

  useEffect(() => {
    loadInitialData();

    // Subscribe to new messages
    const channel = supabase
      .channel('chat_messages')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, (payload) => {
        const newMessage: Message = {
          id: payload.new.id,
          senderId: payload.new.sender_id,
          type: payload.new.type,
          content: payload.new.content,
          fileName: payload.new.file_name,
          timestamp: new Date(payload.new.created_at).getTime(),
          duration: payload.new.duration
        };
        setMessages(prev => [...prev, newMessage]);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async (type: MessageType = 'text', content: string = inputText, fileName?: string) => {
    if (type === 'text' && !content.trim()) return;

    const messagePayload = {
      senderId: currentUser.id,
      type,
      content,
      fileName,
      timestamp: Date.now()
    };

    if (type === 'text') setInputText('');
    await addMessageRemote(messagePayload);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      if (file.type.startsWith('image/')) {
        handleSend('image', result);
      } else if (file.type.startsWith('video/')) {
        handleSend('video', result);
      } else if (file.type.startsWith('audio/')) {
        handleSend('audio', result);
      } else {
        handleSend('file', result, file.name);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="flex flex-col h-full bg-black relative animate-in slide-in-from-right duration-300">
      {/* Header */}
      <div className="h-16 flex items-center justify-between px-2 border-b border-gray-900 bg-black/80 backdrop-blur-xl sticky top-0 z-10">
        <div className="flex items-center">
          <button onClick={onBack} className="text-blue-500 mr-1 p-2">
            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M15 19l-7-7 7-7"/></svg>
          </button>
          <div 
            className="flex items-center gap-2 cursor-pointer active:opacity-70 transition-opacity"
            onClick={onOpenFriendProfile}
          >
            <img 
              src={otherUser?.avatar} 
              className="w-10 h-10 rounded-full object-cover border border-gray-800" 
              alt="Peer"
            />
            <div className="flex flex-col">
              <div className="flex items-center">
                <span className="font-bold text-[15px]">{otherUser?.name}</span>
                {otherUser?.verified && <VerifiedBadge size={12} />}
              </div>
              <span className="text-[10px] text-gray-500 font-medium">Toque para ver perfil</span>
            </div>
          </div>
        </div>
        <div className="flex gap-1 pr-2">
          <button className="text-blue-500 p-2">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"/></svg>
          </button>
          <button className="text-blue-500 p-2">
             <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
          </button>
        </div>
      </div>

      {/* Messages */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-2 scroll-smooth"
      >
        <div className="text-center my-6">
          <span className="text-[10px] bg-[#1c1c1c] text-gray-500 px-3 py-1 rounded-full uppercase tracking-widest font-bold">Criptografia de ponta a ponta</span>
        </div>
        {messages.map(msg => (
          <MessageBubble 
            key={msg.id} 
            message={msg} 
            sender={users[msg.senderId] || { name: '...', avatar: '' }} 
            isMe={msg.senderId === currentUser.id}
            onMediaClick={onViewMedia}
          />
        ))}
      </div>

      {/* Input Area */}
      <div className="p-3 bg-black/90 backdrop-blur-md border-t border-gray-900 pb-8">
        <div className="flex items-end gap-3 bg-[#1c1c1c] rounded-[24px] px-4 py-2 border border-gray-800 shadow-xl">
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="p-1 mb-1 text-blue-500 active:scale-90 transition-transform"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          </button>
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Mensagem..."
            className="flex-1 bg-transparent border-none focus:ring-0 text-[15px] py-2 max-h-32 resize-none"
            rows={1}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
          />
          {inputText.trim() ? (
            <button 
              onClick={() => handleSend()}
              className="text-blue-500 font-bold text-[15px] mb-2 px-1 active:scale-90 transition-transform"
            >
              Enviar
            </button>
          ) : (
            <div className="flex gap-4 mb-2">
              <button className="text-gray-400 active:scale-90 transition-transform">
                <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg>
              </button>
              <button className="text-gray-400 active:scale-90 transition-transform">
                <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/></svg>
              </button>
            </div>
          )}
        </div>
      </div>

      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileUpload} 
        className="hidden" 
        accept="image/*,video/*,audio/*,application/*"
      />
    </div>
  );
};
