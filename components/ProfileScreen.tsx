
import React, { useState, useRef, useEffect } from 'react';
import { User } from '../types';
import { updateUserProfileRemote } from '../lib/storage';
import { VerifiedBadge } from './VerifiedBadge';

interface ProfileScreenProps {
  user: User;
  onUpdate: (user: User) => void;
  onClose: () => void;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({ user, onUpdate, onClose }) => {
  const [name, setName] = useState(user.name);
  const [bio, setBio] = useState(user.bio);
  const [avatar, setAvatar] = useState(user.avatar);
  const [banner, setBanner] = useState(user.banner);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);

  // Sincroniza estado local caso o user mude externamente enquanto a tela está aberta
  useEffect(() => {
    if (!isEditing) {
      setName(user.name);
      setBio(user.bio);
      setAvatar(user.avatar);
      setBanner(user.banner);
    }
  }, [user, isEditing]);

  const avatarInputRef = useRef<HTMLInputElement>(null);
  const bannerInputRef = useRef<HTMLInputElement>(null);

  const handleSave = async () => {
    setLoading(true);
    try {
      // 1. Atualiza no Banco de Dados
      await updateUserProfileRemote(user.id, { 
        name, 
        bio, 
        avatar, 
        banner 
      });
      
      // 2. Notifica o estado global do App.tsx
      onUpdate({ ...user, name, bio, avatar, banner });
      
      // 3. Sucesso: Fecha modo edição
      setIsEditing(false);
    } catch (err) {
      console.error("Falha ao salvar:", err);
      alert("Erro ao salvar alterações. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, setter: (val: string) => void) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validar tamanho (opcional, mas recomendado para Base64)
      if (file.size > 2 * 1024 * 1024) {
        alert("Imagem muito grande! Máximo 2MB.");
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => setter(event.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="flex flex-col h-full bg-black overflow-y-auto pb-12 animate-in slide-in-from-right duration-300">
      <div className="h-14 flex items-center justify-between px-4 border-b border-gray-900 sticky top-0 z-20 bg-black/80 backdrop-blur-xl">
        <button onClick={onClose} className="text-blue-500 flex items-center gap-1 font-medium">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M15 19l-7-7 7-7"/></svg>
          Voltar
        </button>
        <span className="font-bold text-sm uppercase tracking-widest text-gray-400">Meu Perfil</span>
        {isEditing ? (
          <button onClick={handleSave} disabled={loading} className="text-blue-500 font-bold disabled:opacity-50 min-w-[80px]">
            {loading ? (
              <svg className="animate-spin h-5 w-5 mx-auto text-blue-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            ) : 'Salvar'}
          </button>
        ) : (
          <button onClick={() => setIsEditing(true)} className="text-blue-500 font-medium">Editar</button>
        )}
      </div>

      <div className="relative group">
        <div className="h-48 w-full bg-zinc-900 overflow-hidden relative">
          <img src={banner} className="w-full h-full object-cover opacity-60" alt="Banner" />
          {isEditing && (
            <button 
              onClick={() => bannerInputRef.current?.click()}
              className="absolute inset-0 bg-black/40 flex items-center justify-center transition-opacity"
            >
              <div className="bg-white/20 p-3 rounded-full backdrop-blur-md">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
              </div>
            </button>
          )}
        </div>
        
        <div className="absolute -bottom-14 left-6">
          <div className="relative">
            <img 
              src={avatar} 
              className="w-28 h-28 rounded-full border-4 border-black object-cover bg-gray-800 shadow-2xl"
              alt="Avatar"
            />
            {isEditing && (
              <button 
                onClick={() => avatarInputRef.current?.click()}
                className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center"
              >
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="mt-16 px-6 space-y-6">
        <div className="space-y-1">
          {isEditing ? (
            <div className="space-y-2">
              <label className="text-gray-500 text-[10px] uppercase tracking-widest font-bold">Nome de Exibição</label>
              <input 
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="bg-[#1c1c1c] w-full border border-gray-800 rounded-2xl px-4 py-4 text-xl font-bold text-white focus:ring-1 focus:ring-blue-500 outline-none"
                placeholder="Seu nome"
              />
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <h2 className="text-2xl font-bold">{name}</h2>
              {user.verified && <VerifiedBadge size={18} />}
            </div>
          )}
          <p className="text-gray-500 text-sm font-medium">Administrador Verificado</p>
        </div>

        <div className="space-y-2">
          <label className="text-gray-500 text-[10px] uppercase tracking-widest font-bold">Bio</label>
          {isEditing ? (
            <textarea 
              value={bio}
              onChange={(e) => setBio(e.target.value.slice(0, 160))}
              className="bg-[#1c1c1c] w-full border border-gray-800 rounded-2xl px-4 py-4 text-sm min-h-[120px] resize-none text-white focus:ring-1 focus:ring-blue-500 outline-none"
              placeholder="Descreva seu cargo ou perfil..."
            />
          ) : (
            <div className="bg-[#1c1c1c] p-5 rounded-3xl border border-gray-800/50">
              <p className="text-[15px] leading-relaxed text-gray-200">{bio || 'Nenhuma bio definida para este administrador.'}</p>
            </div>
          )}
        </div>
      </div>

      <input type="file" ref={avatarInputRef} onChange={(e) => handleImageUpload(e, setAvatar)} className="hidden" accept="image/*" />
      <input type="file" ref={bannerInputRef} onChange={(e) => handleImageUpload(e, setBanner)} className="hidden" accept="image/*" />
    </div>
  );
};
