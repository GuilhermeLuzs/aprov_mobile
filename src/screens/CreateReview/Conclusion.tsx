import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Award, QrCode } from 'lucide-react-native';
import { Button, MauricioMascot, RewardAmount } from '../../components';
import { colors, icon, radius, size, space, type } from '../../theme';
import { xpPerLevel } from '../../mocks';
import { useWallet } from '../../queries/wallet';
import { levelProgress } from '../../utils/level';
import { formatInt } from '../../utils/format';
import { formatMomentDayMonth } from '../../utils/date';
import type { Company } from '../../types';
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
