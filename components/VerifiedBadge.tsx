
import React from 'react';

export const VerifiedBadge: React.FC<{ size?: number }> = ({ size = 14 }) => {
  return (
    <div 
      className="inline-flex items-center justify-center bg-blue-500 rounded-full ml-1"
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 24 24" fill="white" className="w-4/5 h-4/5">
        <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z" />
      </svg>
    </div>
  );
};
