export type DiscoverySource = 'friend' | 'social' | 'partner' | 'ad' | 'search' | 'other';

import type { AvatarFrame } from './accessory';
import type { Badge } from './badge';

export interface User {
  id: string;
  name: string;
  handle: string;
  avatarUri: string;
  frame?: AvatarFrame;
  bio: string;
  level: number;
  xp: number;
  xpLevelFloor: number;
  xpLevelCeiling: number;
  badges: Badge[];
  badgeCount: number;
  reviewCount: number;
  agreementsReceived: number;
  joinedAt: string;
}

export interface Follow {
  followerId: string;
  followedId: string;
}
