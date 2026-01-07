
import React from 'react';
import { Message, User } from '../types';
import { VerifiedBadge } from './VerifiedBadge';

interface MessageBubbleProps {
  message: Message;
  sender: User;
  isMe: boolean;
  onMediaClick: (message: Message) => void;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message, sender, isMe, onMediaClick }) => {
  const isLink = (text: string) => /^(https?:\/\/[^\s]+)$/.test(text);

  const renderContent = () => {
    switch (message.type) {
      case 'image':
        return (
          <img 
            src={message.content} 
            className="max-w-[240px] rounded-2xl cursor-pointer hover:opacity-90 transition-opacity" 
            onClick={() => onMediaClick(message)}
            alt="Sent photo"
          />
        );
      case 'video':
        return (
          <div 
            className="relative max-w-[240px] cursor-pointer"
            onClick={() => onMediaClick(message)}
          >
            <video src={message.content} className="rounded-2xl w-full" />
            <div className="absolute inset-0 flex items-center justify-center bg-black/20 rounded-2xl">
              <div className="w-10 h-10 bg-white/30 backdrop-blur rounded-full flex items-center justify-center">
                <svg className="w-6 h-6 fill-white" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
              </div>
            </div>
          </div>
        );
      case 'audio':
        return (
          <div className="flex items-center gap-3 px-3 py-2 bg-gray-800 rounded-2xl min-w-[180px]">
            <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center">
              <svg className="w-4 h-4 fill-white" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
            </div>
            <div className="flex-1 h-1 bg-gray-600 rounded-full relative overflow-hidden">
               <div className="absolute top-0 left-0 h-full w-1/3 bg-white" />
            </div>
            <span className="text-[10px] opacity-70">0:{String(message.duration || 12).padStart(2, '0')}</span>
          </div>
        );
      case 'file':
        return (
          <div className="flex items-center gap-3 px-4 py-3 bg-gray-800 rounded-2xl border border-gray-700">
            <svg className="w-6 h-6 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"/></svg>
            <div className="flex flex-col overflow-hidden">
              <span className="text-sm font-medium truncate">{message.fileName}</span>
              <span className="text-[10px] opacity-60">PDF • 2.4 MB</span>
            </div>
          </div>
        );
      case 'text':
      default:
        return (
          <div className={`px-4 py-2 rounded-2xl ${
            isMe 
              ? 'bg-blue-600 text-white' 
              : 'bg-[#262626] text-white'
          }`}>
            {isLink(message.content) ? (
              <a href={message.content} target="_blank" rel="noopener noreferrer" className="underline break-all">
                {message.content}
              </a>
            ) : (
              <span className="text-[15px]">{message.content}</span>
            )}
          </div>
        );
    }
  };

  return (
    <div className={`flex flex-col mb-4 ${isMe ? 'items-end' : 'items-start'}`}>
      <div className={`flex items-center gap-1 mb-1 px-1 ${isMe ? 'flex-row-reverse' : 'flex-row'}`}>
        <span className="text-[11px] font-semibold text-gray-400">{sender.name}</span>
        {sender.verified && <VerifiedBadge size={10} />}
      </div>
      
      <div className={`flex items-end gap-2 ${isMe ? 'flex-row-reverse' : 'flex-row'}`}>
        <img 
          src={sender.avatar} 
          className="w-7 h-7 rounded-full object-cover border border-gray-800 flex-shrink-0"
          alt={sender.name}
        />
        <div className="max-w-[75%]">
          {renderContent()}
        </div>
      </div>
      <span className="text-[9px] text-gray-600 mt-1 px-1">
        {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
      </span>
    </div>
  );
};
