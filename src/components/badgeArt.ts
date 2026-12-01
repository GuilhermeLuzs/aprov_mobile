import { Award, Camera, Compass, Heart, PenLine, ThumbsUp, Trophy, type LucideIcon } from 'lucide-react-native';

const GROUP_ICON: Record<string, LucideIcon> = {
  avaliador: PenLine,
  explorador: Compass,
  confiavel: ThumbsUp,
  'cliente-fiel': Heart,
  registro: Camera,
  referencia: Trophy,
};

export function badgeIcon(group: string): LucideIcon {
  return GROUP_ICON[group] ?? Award;
}
