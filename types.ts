
export interface UserSettings {
  notifications: {
    showPreviews: boolean;
    sounds: boolean;
    vibrate: boolean;
  };
  privacy: {
    readReceipts: boolean;
    onlineStatus: boolean;
    profilePhoto: 'everyone' | 'nobody';
  };
  chats: {
    enterSends: boolean;
    saveToGallery: boolean;
    fontSize: 'small' | 'medium' | 'large';
  };
}

export interface User {
  id: string;
  name: string;
  pin: string;
  avatar: string;
  banner: string;
  bio: string;
  verified: boolean;
  settings?: UserSettings;
}

export type MessageType = 'text' | 'image' | 'video' | 'audio' | 'file' | 'link';

export interface Message {
  id: string;
  senderId: string;
  type: MessageType;
  content: string;
  fileName?: string;
  timestamp: number;
  duration?: number;
}

export interface Status {
  id: string;
  userId: string;
  type: 'image' | 'video';
  content: string;
  timestamp: number;
}

export type AppState = 'splash' | 'login' | 'home' | 'chat' | 'profile' | 'settings' | 'friend-profile' | 'status' | 'calls' | 'communities';

export interface StorageData {
  messages: Message[];
  users: Record<string, User>;
  statuses: Status[];
}
