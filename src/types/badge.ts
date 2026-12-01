import type { CoinIcon } from './company';

export type BadgeTier = 'bronze' | 'prata' | 'ouro';

export type BadgeCompany = {
  id: string;
  name: string;
  logoUri: string;
  coinColor: string;
  coinIcon: CoinIcon;
};

export interface Badge {
  id: string | null;
  slug: string;
  group: string;
  tier: BadgeTier;
  name: string;
  goal: string;
  threshold: number;
  progress: number;
  points: number;
  xp: number;
  earned: boolean;
  earnedAt: string | null;
  featured: boolean;
  company: BadgeCompany | null;
}

export const BADGE_TIER_LABEL: Record<BadgeTier, string> = {
  bronze: 'Bronze',
  prata: 'Prata',
  ouro: 'Ouro',
};

export type CollectionVisibility = 'public' | 'followers' | 'private';

export const COLLECTION_VISIBILITY_LABEL: Record<CollectionVisibility, string> = {
  public: 'Todos',
  followers: 'Quem me segue',
  private: 'Só eu',
};

export type BadgeCollection = {
  featured: Badge[];
  platform: Badge[];
  companies: { company: BadgeCompany; badges: Badge[] }[];
};
