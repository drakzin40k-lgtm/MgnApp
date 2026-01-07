
import React from 'react';

export const CallsScreen: React.FC = () => {
  return (
    <div className="flex flex-col h-full bg-black animate-in fade-in duration-300">
      <div className="px-4 pt-12 pb-4">
        <div className="flex justify-between items-center mb-6">
          <button className="text-blue-500 font-medium">Editar</button>
          <div className="bg-[#1c1c1c] rounded-lg p-1 flex">
            <button className="px-4 py-1 bg-gray-700 rounded-md text-sm font-medium">Todas</button>
            <button className="px-4 py-1 text-sm font-medium">Perdidas</button>
          </div>
          <button className="text-blue-500">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"/></svg>
          </button>
        </div>
        <h1 className="text-3xl font-bold mb-6">Chamadas</h1>
        <div className="bg-[#1c1c1c] rounded-xl p-4 flex items-center gap-4 mb-6">
          <div className="w-12 h-12 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-500">
             <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"/></svg>
          </div>
          <div className="flex-1">
            <p className="font-bold text-blue-500">Criar link de chamada</p>
            <p className="text-gray-500 text-sm">Compartilhe um link para sua chamada</p>
          </div>
        </div>
        <div className="flex flex-col items-center justify-center py-20 text-center opacity-30">
          <p className="text-sm">Nenhuma chamada recente</p>
        </div>
      </div>
    </div>
  );
};
