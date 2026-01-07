
import React, { useState } from 'react';

export const CommunitiesScreen: React.FC = () => {
  const [step, setStep] = useState(0);

  return (
    <div className="flex flex-col h-full bg-black animate-in fade-in duration-300 overflow-y-auto pb-24">
      <div className="px-4 pt-12 pb-4">
        <h1 className="text-3xl font-bold mb-6">Comunidades</h1>
        
        {step === 0 ? (
          <div className="flex flex-col items-center justify-center bg-[#1c1c1c] rounded-2xl p-8 text-center border border-gray-800 shadow-xl">
            <div className="w-24 h-24 bg-gray-800 rounded-3xl flex items-center justify-center mb-6 shadow-inner">
              <svg className="w-12 h-12 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"/></svg>
            </div>
            <h2 className="text-xl font-bold mb-2">Comunidades FLINK</h2>
            <p className="text-gray-400 text-sm mb-6 px-4">Administre múltiplos grupos de forma centralizada. Exclusivo para administradores.</p>
            <button 
              onClick={() => setStep(1)}
              className="w-full py-3 bg-blue-600 rounded-xl font-bold text-white active:scale-95 transition-transform shadow-lg shadow-blue-900/20"
            >
              Começar sua comunidade
            </button>
          </div>
        ) : (
          <div className="space-y-4 animate-in slide-in-from-bottom duration-300">
            <div className="bg-[#1c1c1c] p-4 rounded-xl border border-gray-800">
              <label className="text-xs font-bold text-gray-500 uppercase mb-2 block">Nome da Comunidade</label>
              <input type="text" placeholder="Ex: Time de Desenvolvimento" className="bg-transparent border-none w-full text-white outline-none" autoFocus />
            </div>
            <div className="bg-[#1c1c1c] p-4 rounded-xl border border-gray-800">
              <label className="text-xs font-bold text-gray-500 uppercase mb-2 block">Descrição</label>
              <textarea placeholder="O que é esta comunidade?" className="bg-transparent border-none w-full text-white outline-none resize-none" rows={3}></textarea>
            </div>
            <div className="flex gap-3">
               <button onClick={() => setStep(0)} className="flex-1 py-3 bg-gray-800 rounded-xl font-bold">Cancelar</button>
               <button onClick={() => setStep(0)} className="flex-1 py-3 bg-blue-600 rounded-xl font-bold">Criar</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
