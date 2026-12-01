import { StyleSheet, Text, View } from 'react-native';
import { Award, Star } from 'lucide-react-native';
import { colors, radius, size, space, type } from '../theme';
import { BADGE_TIER_LABEL, type Badge } from '../types';
import { formatInt } from '../utils/format';
import { BadgeIcon } from './BadgeIcon';
import { BottomSheet } from './BottomSheet';
import { Button } from './Button';
import { RewardAmount } from './RewardAmount';

type Props = {
  badge: Badge;
  error?: string | null;
  onClose: () => void;
  onToggleFeatured?: () => void;
};

function footerLabel(badge: Badge): string {
  if (!badge.earned) return `Faltam ${formatInt(badge.threshold - badge.progress)}`;
  return badge.featured ? 'Tirar do destaque' : 'Destacar no perfil';
}

export function BadgeSheet({ badge, error, onClose, onToggleFeatured }: Props) {
  const ratio = badge.threshold > 0 ? badge.progress / badge.threshold : 0;

  return (
    <BottomSheet
      visible
      title={`${badge.name} · ${BADGE_TIER_LABEL[badge.tier]}`}
      closeLabel="Fechar"
      onClose={onClose}
      footer={
        onToggleFeatured ? (
          <Button
            label={footerLabel(badge)}
            variant={badge.featured ? 'secondary' : 'primary'}
            disabled={!badge.earned}
            onPress={onToggleFeatured}
            fullWidth
            style={styles.footerButton}
          />
        ) : undefined
      }
    >
      <View style={styles.content}>
        <BadgeIcon badge={badge} variant="sheet" />
        {badge.company ? <Text style={styles.company}>{badge.company.name}</Text> : null}
        <Text style={styles.goal}>{badge.goal}</Text>
        {badge.earned ? (
          <Text style={styles.status}>Conquistada</Text>
        ) : (
          <View style={styles.progress}>
            <View style={styles.track}>
              <View style={[styles.fill, { width: `${ratio * 100}%` }]} />
            </View>
            <Text style={styles.status}>
              {formatInt(badge.progress)} de {formatInt(badge.threshold)}
            </Text>
          </View>
        )}
        <View style={styles.rewards}>
          <RewardAmount amount={badge.points} label="pontos APROV" icon={Award} />
          <RewardAmount amount={badge.xp} label="XP" icon={Star} />
        </View>
        {error ? <Text style={styles.error}>{error}</Text> : null}
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  content: {
    alignItems: 'center',
    gap: space.md,
    padding: space.lg,
  },
  company: {
    fontFamily: type.bodyBold.family,
    fontSize: type.bodyBold.size,
    lineHeight: type.bodyBold.lineHeight,
    color: colors.inkMuted,
  },
  goal: {
    textAlign: 'center',
    fontFamily: type.body.family,
    fontSize: type.body.size,
    lineHeight: type.body.lineHeight,
    color: colors.ink,
  },
  progress: { alignSelf: 'stretch', alignItems: 'center', gap: space.xs },
  track: {
    alignSelf: 'stretch',
    height: size.progressBar,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceAlt,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: radius.pill,
    backgroundColor: colors.value,
  },
  status: {
    fontFamily: type.caption.family,
    fontSize: type.caption.size,
    lineHeight: type.caption.lineHeight,
    color: colors.inkMuted,
  },
  rewards: { flexDirection: 'row', alignItems: 'center', gap: space.lg },
  error: {
    textAlign: 'center',
    fontFamily: type.caption.family,
    fontSize: type.caption.size,
    lineHeight: type.caption.lineHeight,
    color: colors.disagree,
  },
  footerButton: { flex: 1 },
});
