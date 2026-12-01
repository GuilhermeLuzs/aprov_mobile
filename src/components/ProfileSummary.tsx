import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, space, type } from '../theme';
import type { Badge, User } from '../types';
import { formatInt } from '../utils/format';
import { BadgeCard } from './BadgeCard';
import { useCollectionTileWidth } from './CollectionTile';
import { SectionHeader } from './SectionHeader';
import { UserAvatar } from './UserAvatar';

type Props = {
  user: User;
  level: number;
  reviews: number;
  agreements: number;
  followers: number;
  following: number;
  onPressFollowers: () => void;
  onPressFollowing: () => void;
  emptyBadgesText: string;
  onPressBadge: (badge: Badge) => void;
  onSeeMoreBadges?: () => void;
  children?: ReactNode;
};

export function ProfileSummary({
  user,
  level,
  reviews,
  agreements,
  followers,
  following,
  onPressFollowers,
  onPressFollowing,
  emptyBadgesText,
  onPressBadge,
  onSeeMoreBadges,
  children,
}: Props) {
  const tileWidth = useCollectionTileWidth();

  return (
    <View>
      <View style={styles.identity}>
        <UserAvatar user={user} size="lg" bordered />
        <View style={styles.identityText}>
          <Text style={styles.name}>{user.name}</Text>
          <Text style={styles.levelLabel}>Nível {level}</Text>
        </View>
      </View>

      {user.bio ? <Text style={styles.bio}>{user.bio}</Text> : null}

      <View style={styles.stats}>
        <Stat value={reviews} label={reviews === 1 ? 'avaliação' : 'avaliações'} />
        <Stat value={agreements} label={agreements === 1 ? 'concordância' : 'concordâncias'} />
        <Stat
          value={followers}
          label={followers === 1 ? 'seguidor' : 'seguidores'}
          onPress={onPressFollowers}
        />
        <Stat value={following} label="seguindo" onPress={onPressFollowing} />
      </View>

      {children}

      <View style={styles.section}>
        <SectionHeader
          title="Badges em destaque"
          action={onSeeMoreBadges ? { label: 'Ver mais', onPress: onSeeMoreBadges } : undefined}
        />
        {user.badges.length > 0 ? (
          <View style={styles.badges}>
            {user.badges.map((badge) => (
              <BadgeCard
                key={badge.id ?? badge.slug}
                badge={badge}
                width={tileWidth}
                showFeatured={false}
                onPress={() => onPressBadge(badge)}
              />
            ))}
          </View>
        ) : (
          <Text style={styles.emptyLine}>{emptyBadgesText}</Text>
        )}
      </View>
    </View>
  );
}

function Stat({ value, label, onPress }: { value: number; label: string; onPress?: () => void }) {
  const content = (
    <>
      <Text style={styles.statNumber}>{formatInt(value)}</Text>
      <Text style={styles.statLabel} numberOfLines={1}>
        {label}
      </Text>
    </>
  );
  if (!onPress) {
    return (
      <View style={styles.stat} accessible accessibilityLabel={`${formatInt(value)} ${label}`}>
        {content}
      </View>
    );
  }
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${formatInt(value)} ${label}, ver lista`}
      style={({ pressed }) => [styles.stat, pressed && styles.statPressed]}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  identity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  identityText: { flex: 1 },
  name: {
    fontFamily: type.title.family,
    fontSize: type.title.size,
    lineHeight: type.title.lineHeight,
    color: colors.ink,
  },
  levelLabel: {
    fontFamily: type.caption.family,
    fontSize: type.caption.size,
    lineHeight: type.caption.lineHeight,
    color: colors.inkMuted,
  },
  bio: {
    marginTop: space.md,
    fontFamily: type.body.family,
    fontSize: type.body.size,
    lineHeight: type.body.lineHeight,
    color: colors.inkMuted,
  },
  stats: {
    marginTop: space.lg,
    flexDirection: 'row',
    paddingVertical: space.sm,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  stat: {
    flexGrow: 1,
    flexShrink: 0,
    alignItems: 'center',
    paddingHorizontal: space.xs,
    paddingVertical: space.xs,
    borderRadius: radius.control,
  },
  statNumber: {
    fontFamily: type.numeric.family,
    fontSize: type.title.size,
    lineHeight: type.title.lineHeight,
    color: colors.ink,
  },
  statLabel: {
    fontFamily: type.caption.family,
    fontSize: type.caption.size,
    lineHeight: type.caption.lineHeight,
    color: colors.inkMuted,
  },
  statPressed: { backgroundColor: colors.surfaceAlt },
  section: { marginTop: space.xl },
  badges: {
    flexDirection: 'row',
    gap: space.sm,
  },
  emptyLine: {
    fontFamily: type.body.family,
    fontSize: type.body.size,
    lineHeight: type.body.lineHeight,
    color: colors.inkFaint,
  },
});
