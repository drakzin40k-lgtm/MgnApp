
import React, { useState } from 'react';
import { User, UserSettings } from '../types';
import { VerifiedBadge } from './VerifiedBadge';
import { updateUserProfileRemote } from '../lib/storage';

interface SettingsScreenProps {
  user: User;
  onOpenProfile: () => void;
  onLogout: () => void;
}

type SettingsSection = 'main' | 'account' | 'privacy' | 'chats' | 'notifications';

const DEFAULT_SETTINGS: UserSettings = {
  notifications: { showPreviews: true, sounds: true, vibrate: true },
  privacy: { readReceipts: true, onlineStatus: true, profilePhoto: 'everyone' },
  chats: { enterSends: false, saveToGallery: true, fontSize: 'medium' }
};

export const SettingsScreen: React.FC<SettingsScreenProps> = ({ user, onOpenProfile, onLogout }) => {
  const [activeSection, setActiveSection] = useState<SettingsSection>('main');
  const [loading, setLoading] = useState(false);
  const settings = user.settings || DEFAULT_SETTINGS;

  const updateSettings = async (newSettings: UserSettings) => {
    setLoading(true);
    try {
      await updateUserProfileRemote(user.id, { settings: newSettings });
    } catch (err) {
      alert("Erro ao salvar configurações.");
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = (category: keyof UserSettings, field: string) => {
    const newSettings = { ...settings };
    const cat = newSettings[category] as any;
    cat[field] = !cat[field];
    updateSettings(newSettings);
  };

  const renderToggle = (category: keyof UserSettings, field: string, label: string, description?: string) => {
    const value = (settings[category] as any)[field];
    return (
      <div className="flex items-center justify-between py-3 px-4">
        <div className="flex flex-col">
          <span className="text-[15px] font-medium text-white">{label}</span>
          {description && <span className="text-[12px] text-gray-500">{description}</span>}
        </div>
        <button 
          onClick={() => handleToggle(category, field)}
          className={`w-12 h-7 rounded-full transition-colors relative ${value ? 'bg-green-500' : 'bg-gray-700'}`}
        >
          <div className={`absolute top-1 w-5 h-5 bg-white rounded-full transition-all ${value ? 'left-6' : 'left-1'}`} />
        </button>
      </div>
    );
  };

  const renderHeader = (title: string) => (
    <div className="h-14 flex items-center px-4 border-b border-gray-900 sticky top-0 z-20 bg-black/80 backdrop-blur-xl">
      <button onClick={() => setActiveSection('main')} className="text-blue-500 flex items-center gap-1 font-medium mr-4">
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M15 19l-7-7 7-7"/></svg>
        Ajustes
      </button>
      <h2 className="font-bold text-lg">{title}</h2>
      {loading && <div className="ml-auto w-4 h-4 border-2 border-blue-500 border-t-transparent animate-spin rounded-full" />}
    </div>
  );

  if (activeSection === 'account') {
    return (
      <div className="flex flex-col h-full bg-black animate-in slide-in-from-right duration-300">
        {renderHeader('Conta')}
        <div className="p-4 space-y-6">
          <div className="bg-[#1c1c1c] rounded-xl overflow-hidden border border-gray-800 divide-y divide-gray-800">
             <div className="p-4">
               <p className="text-xs text-gray-500 uppercase font-bold mb-1">ID da Conta</p>
               <p className="text-white font-mono">{user.id}</p>
             </div>
             <div className="p-4">
               <p className="text-xs text-gray-500 uppercase font-bold mb-1">PIN de Acesso</p>
               <div className="flex justify-between items-center">
                 <p className="text-white">****</p>
                 <button className="text-blue-500 text-sm font-bold">Alterar</button>
               </div>
             </div>
          </div>
          <div className="bg-[#1c1c1c] rounded-xl p-4 border border-gray-800">
            <h3 className="text-red-500 font-bold mb-2">Zona de Perigo</h3>
            <button className="w-full text-left py-2 text-red-500 text-sm">Apagar minha conta permanentemente</button>
          </div>
        </div>
      </div>
    );
  }

  if (activeSection === 'privacy') {
    return (
      <div className="flex flex-col h-full bg-black animate-in slide-in-from-right duration-300">
        {renderHeader('Privacidade')}
        <div className="p-4 space-y-4">
          <div className="bg-[#1c1c1c] rounded-xl overflow-hidden border border-gray-800 divide-y divide-gray-800">
            {renderToggle('privacy', 'readReceipts', 'Confirmação de Leitura', 'Se desativado, você não verá nem enviará confirmações.')}
            {renderToggle('privacy', 'onlineStatus', 'Visto por Último', 'Mostra quando você esteve online pela última vez.')}
          </div>
          <p className="px-4 text-[12px] text-gray-500">Configurações de privacidade são aplicadas a todos os administradores da rede FLINK.</p>
        </div>
      </div>
    );
  }

  if (activeSection === 'chats') {
    return (
      <div className="flex flex-col h-full bg-black animate-in slide-in-from-right duration-300">
        {renderHeader('Conversas')}
        <div className="p-4 space-y-4">
          <div className="bg-[#1c1c1c] rounded-xl overflow-hidden border border-gray-800 divide-y divide-gray-800">
            {renderToggle('chats', 'enterSends', 'Enviar com Enter', 'A tecla Enter envia a mensagem no chat.')}
            {renderToggle('chats', 'saveToGallery', 'Salvar Fotos', 'Salva mídias recebidas no armazenamento do app.')}
          </div>
        </div>
      </div>
    );
  }

  if (activeSection === 'notifications') {
    return (
      <div className="flex flex-col h-full bg-black animate-in slide-in-from-right duration-300">
        {renderHeader('Notificações')}
        <div className="p-4 space-y-4">
          <div className="bg-[#1c1c1c] rounded-xl overflow-hidden border border-gray-800 divide-y divide-gray-800">
            {renderToggle('notifications', 'showPreviews', 'Mostrar Pré-visualização', 'Exibe o texto da mensagem nas notificações.')}
            {renderToggle('notifications', 'sounds', 'Sons no App', 'Reproduz sons ao enviar e receber mensagens.')}
            {renderToggle('notifications', 'vibrate', 'Vibrar', 'Vibra o dispositivo ao receber alertas.')}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-[#000] animate-in fade-in duration-300 overflow-y-auto pb-24">
      <div className="px-4 pt-12 pb-4">
        <h1 className="text-3xl font-bold mb-6">Configurações</h1>
        
        {/* Profile Card */}
        <button 
          onClick={onOpenProfile}
          className="w-full bg-[#1c1c1c] rounded-2xl p-4 flex items-center gap-4 mb-8 active:scale-[0.98] transition-all border border-gray-800 shadow-lg"
        >
          <img src={user.avatar} className="w-16 h-16 rounded-full object-cover border-2 border-gray-900" />
          <div className="flex-1 text-left">
            <div className="flex items-center gap-1">
              <span className="text-xl font-bold">{user.name}</span>
              {user.verified && <VerifiedBadge size={14} />}
            </div>
            <p className="text-gray-500 text-sm truncate">{user.bio || 'Sem bio definida'}</p>
          </div>
          <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path d="M9 5l7 7-7 7" />
          </svg>
        </button>

        {/* Sections */}
        <div className="space-y-6">
          <div className="bg-[#1c1c1c] rounded-2xl overflow-hidden divide-y divide-gray-800 border border-gray-800 shadow-md">
            {[
              { id: 'account', title: 'Conta', icon: 'M12 11c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z', color: 'bg-blue-500' },
              { id: 'privacy', title: 'Privacidade', icon: 'M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z', color: 'bg-teal-500' },
              { id: 'chats', title: 'Conversas', icon: 'M20 2H4c-1.1 0-1.99.9-1.99 2L2 22l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z', color: 'bg-green-500' },
              { id: 'notifications', title: 'Notificações', icon: 'M12 22c1.1 0 2-.9 2-2h-4a2 2 0 002 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z', color: 'bg-red-500' },
            ].map((item) => (
              <button 
                key={item.id} 
                onClick={() => setActiveSection(item.id as SettingsSection)}
                className="w-full px-4 py-4 flex items-center gap-3 active:bg-gray-800 transition-colors"
              >
                <div className={`${item.color} p-2 rounded-xl text-white shadow-sm`}>
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                    <path d={item.icon} />
                  </svg>
                </div>
                <span className="flex-1 text-left font-semibold text-[16px]">{item.title}</span>
                <svg className="w-4 h-4 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path d="M9 5l7 7-7 7" />
                </svg>
              </button>
            ))}
          </div>

          <button 
            onClick={onLogout}
            className="w-full bg-[#1c1c1c] rounded-2xl p-4 text-red-500 font-bold active:bg-gray-800 transition-colors border border-gray-800 shadow-md"
          >
            Sair do MSN FLINK
          </button>
          
          <div className="text-center pb-8">
            <p className="text-gray-700 text-[10px] font-bold uppercase tracking-[0.3em]">Flink Corporation v1.4.2</p>
          </div>
        </div>
      </div>
    </div>
  );
};
