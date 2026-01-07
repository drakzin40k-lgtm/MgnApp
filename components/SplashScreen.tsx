
import React from 'react';
import { FLINK_LOGO } from '../constants';

export const SplashScreen: React.FC = () => {
  return (
    <div className="fixed inset-0 bg-black flex flex-col items-center justify-center z-50 animate-in fade-in duration-700">
      <div 
        className="mb-8 transform scale-125 animate-pulse"
        dangerouslySetInnerHTML={{ __html: FLINK_LOGO }}
      />
      <div className="absolute bottom-16 text-center">
        <p className="text-gray-500 text-xs tracking-[0.3em] uppercase mb-2">Developed by</p>
        <h1 className="text-2xl font-bold tracking-widest text-white">FLINK</h1>
      </div>
    </div>
  );
};
