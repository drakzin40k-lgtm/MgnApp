
import React from 'react';
import { Message } from '../types';

interface MediaViewerProps {
  message: Message | null;
  onClose: () => void;
}

export const MediaViewer: React.FC<MediaViewerProps> = ({ message, onClose }) => {
  if (!message) return null;

  return (
    <div className="fixed inset-0 z-[100] bg-black flex flex-col items-center justify-center animate-in fade-in duration-300">
      <div className="absolute top-0 w-full p-4 flex justify-between items-center bg-gradient-to-b from-black/80 to-transparent">
        <button onClick={onClose} className="p-2 bg-white/10 rounded-full backdrop-blur-md">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M6 18L18 6M6 6l12 12"/></svg>
        </button>
        <div className="text-center">
            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Mídia do Chat</p>
            <p className="text-[12px]">{new Date(message.timestamp).toLocaleString()}</p>
        </div>
        <button className="p-2 bg-white/10 rounded-full backdrop-blur-md">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
        </button>
      </div>

      <div className="w-full h-full flex items-center justify-center p-4">
        {message.type === 'image' ? (
          <img src={message.content} className="max-w-full max-h-full object-contain rounded-lg" alt="Full view" />
        ) : (
          <video src={message.content} controls autoPlay className="max-w-full max-h-full rounded-lg" />
        )}
      </div>
    </div>
  );
};
