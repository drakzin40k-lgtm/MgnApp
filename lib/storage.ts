
import { Message, User, Status } from '../types';
import { supabase } from './supabase';

export const getRemoteUsers = async (): Promise<Record<string, User>> => {
  const { data, error } = await supabase.from('users').select('*');
  if (error) {
    console.error("Erro ao buscar usuários:", error.message);
    return {};
  }
  return (data || []).reduce((acc, user) => ({ ...acc, [user.id]: user }), {});
};

export const getRemoteMessages = async (): Promise<Message[]> => {
  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .order('created_at', { ascending: true });
  
  if (error) {
    console.error("Erro ao buscar mensagens:", error.message);
    return [];
  }
  
  return (data || []).map(m => ({
    id: m.id,
    senderId: m.sender_id,
    type: m.type as any,
    content: m.content,
    fileName: m.file_name,
    timestamp: new Date(m.created_at).getTime(),
    duration: m.duration
  }));
};

export const addMessageRemote = async (message: Partial<Message>) => {
  const { error } = await supabase.from('messages').insert({
    sender_id: message.senderId,
    type: message.type,
    content: message.content,
    file_name: message.fileName,
    duration: message.duration
  });
  if (error) throw error;
};

export const updateUserProfileRemote = async (userId: string, updates: Partial<User>) => {
  const payload: any = {
    updated_at: new Date().toISOString()
  };
  
  if (updates.name !== undefined) payload.name = updates.name;
  if (updates.bio !== undefined) payload.bio = updates.bio;
  if (updates.avatar !== undefined) payload.avatar = updates.avatar;
  if (updates.banner !== undefined) payload.banner = updates.banner;
  if (updates.settings !== undefined) payload.settings = updates.settings;
  if (updates.pin !== undefined) payload.pin = updates.pin;

  const { error } = await supabase
    .from('users')
    .update(payload)
    .eq('id', userId);
    
  if (error) throw error;
};

export const addStatusRemote = async (status: Partial<Status>) => {
  const { error } = await supabase.from('statuses').insert({
    user_id: status.userId,
    type: status.type,
    content: status.content
  });
  if (error) throw error;
};

export const getRemoteStatuses = async (): Promise<Status[]> => {
  const { data, error } = await supabase
    .from('statuses')
    .select('*')
    .order('created_at', { descending: true });
    
  if (error) {
    console.error("Erro ao buscar status:", error.message);
    return [];
  }
  
  return (data || []).map(s => ({
    id: s.id,
    userId: s.user_id,
    type: s.type as any,
    content: s.content,
    timestamp: new Date(s.created_at).getTime()
  }));
};
