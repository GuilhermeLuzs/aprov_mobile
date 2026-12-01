import { apiRequest } from './client';

export type ApiBadgeCompany = {
  id: string;
  name: string;
  logoUrl: string | null;
  coinColor: string | null;
  coinIcon: string | null;
};

export type ApiBadge = {
  id: string | null;
  slug: string;
  group: string;
  tier: 'bronze' | 'prata' | 'ouro';
  name: string;
  goal: string;
  threshold: number;
  progress: number;
  points: number;
  xp: number;
  earned: boolean;
  earnedAt: string | null;
  featured: boolean;
  company: ApiBadgeCompany | null;
};

export type ApiBadgeCollection = {
  featured: ApiBadge[];
  platform: ApiBadge[];
  companies: { company: ApiBadgeCompany; earnedCount: number; badges: ApiBadge[] }[];
};

export async function apiBadges(): Promise<ApiBadgeCollection> {
  return apiRequest<ApiBadgeCollection>('me/badges', { auth: true });
}

export async function apiFeatureBadge(badgeId: string, featured: boolean): Promise<ApiBadgeCollection> {
  return apiRequest<ApiBadgeCollection>(`me/badges/${badgeId}/featured`, { method: 'PUT', auth: true, body: { featured } });
}

export type ApiCustomerCollection = Omit<ApiBadgeCollection, 'featured'> & { ownedAccessoryIds: string[] };

export async function apiCustomerCollection(customerId: string): Promise<ApiCustomerCollection> {
  return apiRequest<ApiCustomerCollection>(`customers/${customerId}/collection`, { auth: true });
}
