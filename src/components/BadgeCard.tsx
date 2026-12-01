import { BADGE_TIER_LABEL, type Badge } from '../types';
import { formatInt } from '../utils/format';
import { BadgeIcon } from './BadgeIcon';
import { CollectionTile } from './CollectionTile';

type Props = {
  badge: Badge;
  width: number;
  showFeatured?: boolean;
  onPress: () => void;
};

function badgeLabel(badge: Badge): string {
  const parts = [badge.name, BADGE_TIER_LABEL[badge.tier]];
  if (badge.company) parts.push(badge.company.name);
  parts.push(badge.earned ? 'conquistada' : badge.goal);
  return parts.join(', ');
}

export function BadgeCard({ badge, width, showFeatured = true, onPress }: Props) {
  return (
    <CollectionTile
      title={badge.name}
      caption={badge.earned ? undefined : `${formatInt(badge.progress)} de ${formatInt(badge.threshold)}`}
      marker={showFeatured && badge.featured ? 'Em destaque' : undefined}
      faded={!badge.earned}
      width={width}
      onPress={onPress}
      accessibilityLabel={badgeLabel(badge)}
    >
      <BadgeIcon badge={badge} variant="tile" />
    </CollectionTile>
  );
}
