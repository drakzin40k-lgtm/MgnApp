
import { User } from './types';

export const INITIAL_USERS: Record<string, User> = {
  'admin1': {
    id: 'admin1',
    name: 'Marcos',
    pin: '0903',
    avatar: 'https://picsum.photos/seed/marcos/200',
    banner: 'https://picsum.photos/seed/marcos-banner/800/400',
    bio: 'Administrador 1 do MSN FLINK',
    verified: true
  },
  'admin2': {
    id: 'admin2',
    name: 'Marco',
    pin: '2011',
    avatar: 'https://picsum.photos/seed/marco/200',
    banner: 'https://picsum.photos/seed/marco-banner/800/400',
    bio: 'Administrador 2 do MSN FLINK',
    verified: true
  }
};

export const STORAGE_KEY = 'msn_flink_storage_v1';

export const FLINK_LOGO = `
<svg width="120" height="120" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="flinkGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#3B82F6" />
      <stop offset="100%" style="stop-color:#1D4ED8" />
    </linearGradient>
    <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="3" result="blur" />
      <feComposite in="SourceGraphic" in2="blur" operator="over" />
    </filter>
  </defs>
  <rect width="100" height="100" rx="30" fill="url(#flinkGrad)"/>
  <path d="M28 25H72V34H40V46H68V55H40V75H28V25Z" fill="white" filter="url(#glow)"/>
  <circle cx="78" cy="78" r="6" fill="#93C5FD" />
</svg>
`;
