
import React, { useState } from 'react';
import { User } from '../types';
import { FLINK_LOGO } from '../constants';
import { getRemoteUsers } from '../lib/storage';

interface LoginScreenProps {
  onLogin: (user: User) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleKeyPress = (num: string) => {
    if (loading) return;
    if (pin.length < 4) {
      const newPin = pin + num;
      setPin(newPin);
      if (newPin.length === 4) {
        verifyPin(newPin);
      }
    }
  };

  const handleBackspace = () => {
    if (loading) return;
    setPin(pin.slice(0, -1));
    setError(false);
  };

  const verifyPin = async (submittedPin: string) => {
    setLoading(true);
    const users = await getRemoteUsers();
    const user = Object.values(users).find(u => u.pin === submittedPin);
    
    if (user) {
      onLogin(user);
    } else {
      setError(true);
      setTimeout(() => {
        setPin('');
        setError(false);
        setLoading(false);
      }, 600);
    }
  };

  return (
    <div className="flex flex-col h-full bg-black items-center justify-between py-12 px-8 overflow-hidden animate-in fade-in duration-500">
      <div className="flex flex-col items-center mt-8">
        <div 
          className="w-24 h-24 mb-8 transform hover:scale-105 transition-transform"
          dangerouslySetInnerHTML={{ __html: FLINK_LOGO }}
        />
        <h2 className="text-2xl font-bold mb-2 tracking-tight text-white">Entrar no MSN FLINK</h2>
        <p className="text-gray-400 text-sm font-medium">Digite seu PIN de segurança</p>
      </div>

      <div className="flex flex-col items-center w-full max-w-xs">
        <div className={`flex gap-6 mb-16 ${error ? 'animate-shake' : ''}`}>
          {[0, 1, 2, 3].map(i => (
            <div 
              key={i}
              className={`w-4 h-4 rounded-full border-2 border-gray-700 transition-all duration-300 ${
                pin.length > i ? 'bg-blue-500 scale-125 border-blue-400 shadow-[0_0_12px_rgba(59,130,246,0.6)]' : ''
              } ${error ? 'border-red-500 bg-red-500 animate-pulse shadow-[0_0_12px_rgba(239,68,68,0.6)]' : ''}`}
            />
          ))}
        </div>

        <div className="grid grid-cols-3 gap-y-6 gap-x-8 w-full">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(num => (
            <button
              key={num}
              onClick={() => handleKeyPress(num)}
              disabled={loading}
              className="w-16 h-16 rounded-full bg-gray-900/30 border border-gray-800 flex items-center justify-center text-2xl font-medium active:bg-gray-800 active:scale-90 transition-all disabled:opacity-50 text-white"
            >
              {num}
            </button>
          ))}
          <div />
          <button
            onClick={() => handleKeyPress('0')}
            disabled={loading}
            className="w-16 h-16 rounded-full bg-gray-900/30 border border-gray-800 flex items-center justify-center text-2xl font-medium active:bg-gray-800 active:scale-90 transition-all disabled:opacity-50 text-white"
          >
            0
          </button>
          <button
            onClick={handleBackspace}
            disabled={loading}
            className="w-16 h-16 rounded-full flex items-center justify-center text-gray-600 active:text-white transition-colors disabled:opacity-50"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 4H8l-7 8 7 8h13a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2z"/><line x1="18" y1="9" x2="12" y2="15"/><line x1="12" y1="9" x2="18" y2="15"/></svg>
          </button>
        </div>
      </div>

      <div className="flex flex-col items-center gap-2">
        <div className="text-gray-600 text-[10px] uppercase tracking-[0.4em] font-bold">
          {loading ? 'Validando PIN...' : 'FLINK Private Access'}
        </div>
        <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
      </div>
    </div>
  );
};
