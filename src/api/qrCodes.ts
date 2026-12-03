import { apiRequest } from './client';

export type ResolvedQrCode = { itemId: number; title: string };

const TOKEN_PATTERN = /^[A-Za-z0-9]{32}$/;

export function qrTokenFrom(scanned: string): string | null {
  const text = scanned.trim();
  if (TOKEN_PATTERN.test(text)) return text;

  const match = /\/q\/([A-Za-z0-9]{32})\/?(?:[?#].*)?$/.exec(text);
  return match ? match[1] : null;
}

export async function apiResolveQrCode(token: string): Promise<ResolvedQrCode> {
  return apiRequest<ResolvedQrCode>('qr-codes/resolve', { method: 'POST', body: { token }, auth: true });
}
