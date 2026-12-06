import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Award, QrCode } from 'lucide-react-native';
import { BadgeIcon, Button, MauricioMascot, RewardAmount } from '../../components';
import { colors, icon, radius, size, space, type } from '../../theme';
import { xpPerLevel } from '../../mocks';
import { useWallet } from '../../queries/wallet';
import { levelProgress } from '../../utils/level';
import { formatInt } from '../../utils/format';
import { formatMomentDayMonth } from '../../utils/date';
import { BADGE_TIER_LABEL, type Company } from '../../types';
import type { Rewards } from './rewards';

type Props = {
  company: Company;
  rewards: Rewards;
  onViewReview: () => void;
  onReviewAnother: () => void;
};

export function Conclusion({ company, rewards, onViewReview, onReviewAnother }: Props) {
  const insets = useSafeAreaInsets();

  const { xp } = useWallet();
  const now = levelProgress(xp, xpPerLevel);
  const before = levelProgress(xp - rewards.xp, xpPerLevel);
  const leveledUp = now.level > before.level;

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <View style={styles.hero}>
        <MauricioMascot size={120} mood="starry" />
        <Text style={styles.title}>Avaliação publicada!</Text>

        <View style={styles.rewards}>
          <RewardAmount
            amount={rewards.coins}
            label={company.coinName}
            tone="onBrand"
            coin={{ icon: company.coinIcon, color: company.coinColor }}
          />
          <RewardAmount amount={rewards.points} label="pontos APROV" icon={Award} tone="onBrand" />
        </View>

        {rewards.releasesAt ? (
          <Text style={styles.hold}>
            As moedas e os pontos caem na carteira em {formatMomentDayMonth(rewards.releasesAt)}, depois de um prazo
            para denúncias.
          </Text>
        ) : null}

        {rewards.verified ? (
          <View style={styles.verified}>
            <QrCode size={icon.size.sm} color={colors.surface} strokeWidth={icon.strokeWidth} />
            <Text style={styles.verifiedText}>Item verificado pelo QR code</Text>
          </View>
        ) : null}

        {rewards.badges.length > 0 ? (
          <View style={styles.badges}>
            <Text style={styles.badgesTitle}>
              {rewards.badges.length === 1 ? 'Badge conquistada!' : `${rewards.badges.length} badges conquistadas!`}
            </Text>
            {rewards.badges.map((badge) => (
              <View key={badge.id} style={styles.badgeRow}>
                <BadgeIcon badge={badge} variant="tile" />
                <View style={styles.badgeInfo}>
                  <Text style={styles.badgeName}>
                    {badge.name} · {BADGE_TIER_LABEL[badge.tier]}
                    {badge.company ? ` · ${badge.company.name}` : ''}
                  </Text>
                  <Text style={styles.badgeReward}>
                    +{formatInt(badge.points)} pontos APROV e +{formatInt(badge.xp)} XP
                  </Text>
                </View>
              </View>
            ))}
          </View>
        ) : null}

        <View style={styles.level}>
          <Text style={styles.levelTitle}>
            {leveledUp ? `Você subiu para o nível ${now.level}!` : `Nível ${now.level}`}
          </Text>
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${now.progress * 100}%` }]} />
          </View>
          <Text style={styles.levelText}>
            +{formatInt(rewards.xp)} XP · faltam {formatInt(now.xpToNext)} XP para o nível {now.level + 1}
          </Text>
        </View>
      </View>

      <View style={[styles.footer, { paddingBottom: insets.bottom + space.md }]}>
        <Button
          label="Ver minha avaliação"
          tone="onBrand"
          fullWidth
          onPress={onViewReview}
        />
        <Button
          label="Avaliar outro item"
          variant="text"
          tone="onBrand"
          fullWidth
          onPress={onReviewAnother}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.primaryBright },
  hero: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.xl,
  },
  title: {
    marginTop: space.xl,
    fontFamily: type.display.family,
    fontSize: type.display.size,
    lineHeight: type.display.lineHeight,
    color: colors.surface,
    textAlign: 'center',
  },
  rewards: {
    marginTop: space.xl,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: space.xl,
  },
  hold: {
    marginTop: space.md,
    textAlign: 'center',
    fontFamily: type.caption.family,
    fontSize: type.caption.size,
    lineHeight: type.caption.lineHeight,
    color: colors.surface,
  },
  verified: {
    marginTop: space.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    paddingHorizontal: space.md,
    paddingVertical: space.xs,
    borderRadius: radius.pill,
    backgroundColor: colors.primaryPress,
  },
  verifiedText: {
    fontFamily: type.micro.family,
    fontSize: type.micro.size,
    lineHeight: type.micro.lineHeight,
    color: colors.surface,
  },
  badges: {
    marginTop: space.lg,
    alignSelf: 'stretch',
    gap: space.sm,
    padding: space.md,
    borderRadius: radius.card,
    backgroundColor: colors.primaryPress,
  },
  badgesTitle: {
    textAlign: 'center',
    fontFamily: type.subtitle.family,
    fontSize: type.subtitle.size,
    lineHeight: type.subtitle.lineHeight,
    color: colors.surface,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  badgeInfo: {
    flex: 1,
    gap: space.xs,
  },
  badgeName: {
    fontFamily: type.bodyBold.family,
    fontSize: type.bodyBold.size,
    lineHeight: type.bodyBold.lineHeight,
    color: colors.surface,
  },
  badgeReward: {
    fontFamily: type.caption.family,
    fontSize: type.caption.size,
    lineHeight: type.caption.lineHeight,
    color: colors.valueDim,
  },
  level: {
    marginTop: space.xl,
    alignSelf: 'stretch',
    gap: space.sm,
  },
  levelTitle: {
    textAlign: 'center',
    fontFamily: type.subtitle.family,
    fontSize: type.subtitle.size,
    lineHeight: type.subtitle.lineHeight,
    color: colors.surface,
  },
  track: {
    height: size.progressBar,
    borderRadius: radius.pill,
    backgroundColor: colors.primaryPress,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: radius.pill,
    backgroundColor: colors.value,
  },
  levelText: {
    textAlign: 'center',
    fontFamily: type.caption.family,
    fontSize: type.caption.size,
    lineHeight: type.caption.lineHeight,
    color: colors.valueDim,
  },
  footer: {
    paddingHorizontal: space.lg,
    paddingTop: space.md,
    gap: space.sm,
  },
});
