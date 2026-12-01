import { brandGradient, framePalette } from '../theme';
import type { AvatarFrame } from '../types';

export function frameOf(asset: string): AvatarFrame {
  return { colors: asset in framePalette ? [framePalette[asset as keyof typeof framePalette]] : brandGradient };
}

export function frameFromAsset(asset: string | null | undefined): AvatarFrame | undefined {
  return asset ? frameOf(asset) : undefined;
}
