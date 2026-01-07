
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { SplashScreen } from './components/SplashScreen';
import { LoginScreen } from './components/LoginScreen';
import { HomeScreen } from './components/HomeScreen';
import { ChatScreen } from './components/ChatScreen';
import { ProfileScreen } from './components/ProfileScreen';
import { SettingsScreen } from './components/SettingsScreen';
import { FriendProfileScreen } from './components/FriendProfileScreen';
import { StatusScreen } from './components/StatusScreen';
import { CallsScreen } from './components/CallsScreen';
import { CommunitiesScreen } from './components/CommunitiesScreen';
import { MediaViewer } from './components/MediaViewer';
import { TabNavBar } from './components/TabNavBar';
import { AppState, User, Message } from './types';
import { getRemoteUsers } from './lib/storage';
import { supabase } from './lib/supabase';

const App: React.FC = () => {
  const [currentScreen, setCurrentScreen] = useState<AppState>('splash');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [viewingMedia, setViewingMedia] = useState<Message | null>(null);
  const [otherUser, setOtherUser] = useState<User | null>(null);
  const [notification, setNotification] = useState<{title: string, body: string, type: 'message' | 'status'} | null>(null);
  
  const currentUserRef = useRef<User | null>(null);

  const fetchUsers = useCallback(async (activeId?: string) => {
    try {
      const users = await getRemoteUsers();
      const myId = activeId || localStorage.getItem('flink_session_user_id');
      
      if (myId && users[myId]) {
        const me = users[myId];
        setCurrentUser(me);
        currentUserRef.current = me;
        
        const other = Object.values(users).find(u => u.id !== myId);
        if (other) setOtherUser(other);
        return true;
      }
    } catch (err) {
      console.error("Erro na sincronização:", err);
    }
    return false;
  }, []);

  useEffect(() => {
    const init = async () => {
        const storedUserId = localStorage.getItem('flink_session_user_id');
        if (storedUserId) {
            const success = await fetchUsers(storedUserId);
            if (success) {
                setTimeout(() => setCurrentScreen('home'), 1500);
            } else {
                setCurrentScreen('login');
            }
        } else {
            setTimeout(() => setCurrentScreen('login'), 2500);
        }
    };
    init();
  }, [fetchUsers]);

  // Sincronização em Tempo Real Global
  useEffect(() => {
    const channel = supabase
      .channel('flink_global_realtime')
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'users' }, (payload) => {
        if (currentUserRef.current && payload.new.id === currentUserRef.current.id) {
            setCurrentUser(payload.new as User);
            currentUserRef.current = payload.new as User;
        } else {
            setOtherUser(payload.new as User);
        }
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, (payload) => {
        if (currentUserRef.current && payload.new.sender_id !== currentUserRef.current.id) {
           if (currentScreen !== 'chat') {
             // Respeitar configuração de mostrar pré-visualização
             const showPreview = currentUserRef.current.settings?.notifications?.showPreviews ?? true;
             setNotification({
               title: 'Nova Mensagem',
               body: showPreview 
                ? (payload.new.type === 'text' ? payload.new.content : 'Enviou uma mídia')
                : 'Você recebeu uma nova mensagem.',
               type: 'message'
             });
           }
        }
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'statuses' }, (payload) => {
        if (currentUserRef.current && payload.new.user_id !== currentUserRef.current.id) {
           if (currentScreen !== 'status') {
             setNotification({
               title: 'Novo Status',
               body: 'Uma nova atualização de administrador foi postada.',
               type: 'status'
             });
           }
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [currentScreen]);

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const handleLogin = (user: User) => {
    localStorage.setItem('flink_session_user_id', user.id);
    setCurrentUser(user);
    currentUserRef.current = user;
    setCurrentScreen('home');
    fetchUsers(user.id);
  };

  const handleLogout = () => {
    localStorage.removeItem('flink_session_user_id');
    setCurrentUser(null);
    currentUserRef.current = null;
    setCurrentScreen('login');
  };

  const handleUserUpdate = (updatedUser: User) => {
    setCurrentUser(updatedUser);
    currentUserRef.current = updatedUser;
  };

  const renderScreen = () => {
    if (currentScreen === 'splash') return <SplashScreen />;
    
    if (!currentUser) {
      return <LoginScreen onLogin={handleLogin} />;
    }

    switch (currentScreen) {
      case 'home':
        return <HomeScreen currentUser={currentUser} onOpenChat={() => setCurrentScreen('chat')} />;
      case 'status':
        return <StatusScreen user={currentUser} />;
      case 'calls':
        return <CallsScreen />;
      case 'communities':
        return <CommunitiesScreen />;
      case 'settings':
        return <SettingsScreen user={currentUser} onOpenProfile={() => setCurrentScreen('profile')} onLogout={handleLogout} />;
      case 'profile':
        return <ProfileScreen user={currentUser} onUpdate={handleUserUpdate} onClose={() => setCurrentScreen('settings')} />;
      case 'chat':
        return (
          <ChatScreen 
            currentUser={currentUser} 
            onBack={() => setCurrentScreen('home')}
            onOpenFriendProfile={() => setCurrentScreen('friend-profile')} 
            onViewMedia={(msg) => setViewingMedia(msg)}
          />
        );
      case 'friend-profile':
        return otherUser ? <FriendProfileScreen friend={otherUser} onClose={() => setCurrentScreen('chat')} /> : null;
      default:
        return <HomeScreen currentUser={currentUser} onOpenChat={() => setCurrentScreen('chat')} />;
    }
  };

  const showTabBar = ['home', 'settings', 'status', 'calls', 'communities'].includes(currentScreen);

  return (
    <div className="w-full h-[100dvh] max-w-[500px] mx-auto relative overflow-hidden bg-black shadow-2xl ring-1 ring-gray-900 text-white">
      {notification && (
        <div 
          className="absolute top-12 left-4 right-4 z-[100] animate-in slide-in-from-top duration-500 cursor-pointer"
          onClick={() => {
            setCurrentScreen(notification.type === 'message' ? 'chat' : 'status');
            setNotification(null);
          }}
        >
          <div className="bg-[#1c1c1c]/95 backdrop-blur-2xl border border-white/10 p-4 rounded-[1.8rem] shadow-[0_20px_50px_rgba(0,0,0,0.6)] flex items-center gap-4">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${notification.type === 'message' ? 'bg-blue-600' : 'bg-purple-600'} shadow-lg`}>
              {notification.type === 'message' ? (
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"/></svg>
              ) : (
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
              )}
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="font-bold text-[14px] text-white leading-tight">{notification.title}</p>
              <p className="text-[12px] text-gray-400 truncate leading-snug">{notification.body}</p>
            </div>
          </div>
        </div>
      )}

      {renderScreen()}
      
      {showTabBar && (
        <TabNavBar 
          activeTab={currentScreen} 
          onTabChange={(tab) => setCurrentScreen(tab)} 
        />
      )}

      {viewingMedia && (
        <MediaViewer 
          message={viewingMedia} 
          onClose={() => setViewingMedia(null)} 
        />
      )}
      
      <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-32 h-1 bg-white/20 rounded-full z-[90] pointer-events-none" />
    </div>
  );
};

export default App;
