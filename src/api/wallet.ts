import type { ReportReason, ReportTarget } from '../types';
import type { ApiCompanySummary } from './catalog';
import { apiRequest } from './client';

export type ApiWallet = {
  aprovPoints: number;
  aprovPointsDebt: number;
  xp: number;
  level: number;
  coins: { companyId: number; amount: number; debt: number; couponCount: number; company?: ApiCompanySummary }[];
  held?: ApiHeldReward[];
  account?: ApiAccountStanding;
};

export type ApiHeldReward = {
  reviewId: number;
  itemTitle: string | null;
  companyName: string | null;
  coins: number;
  aprovPoints: number;
  releasesAt: string;
};

export type ApiAccountStanding = {
  strikes: { reason: ReportReason; target: ReportTarget; expiresAt: string }[];
  strikesToBlock: number;
  blockedUntil: string | null;
};

export async function apiWallet(): Promise<ApiWallet> {
  return apiRequest<ApiWallet>('me/wallet', { auth: true });
}
