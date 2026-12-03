import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Award, ChevronRight, Clock, ShieldAlert, Store } from 'lucide-react-native';
import { Button, CoinBadge, EmptyState, SectionHeader } from '../../components';
import type { ProfileStackNavigation } from '../../navigation/types';
import { colors, icon, radius, space, type } from '../../theme';
import { useWallet, type AccountStanding, type HeldReward } from '../../queries/wallet';
import { REPORT_REASON_LABEL } from '../../types';
import { formatMomentDayMonth } from '../../utils/date';
import { formatInt } from '../../utils/format';

export default function WalletScreen() {
  const navigation = useNavigation<ProfileStackNavigation<'Wallet'>>();
  const wallet = useWallet();

  const openCoupons = (companyId: string) =>
    navigation.navigate('MainTabs', {
      screen: 'ShopTab',
      params: { screen: 'CompanyCoupons', params: { companyId }, initial: false },
    });

  const balances = wallet.coins
    .filter((c) => c.amount > 0 || c.debt > 0)
    .filter((c) => c.company !== undefined)
    .sort((a, b) => b.amount - a.amount);

  const header = (
    <View>
      <View style={styles.pointsCard}>
        <View style={styles.pointsRow}>
          <Award size={icon.size.lg} color={colors.surface} strokeWidth={icon.strokeWidth} />
          <Text style={styles.pointsLabel}>Pontos APROV</Text>
        </View>
        <Text style={styles.pointsValue}>{formatInt(wallet.aprovPoints)}</Text>
        <Text style={styles.pointsHint}>Você ganha pontos a cada avaliação publicada.</Text>
        {wallet.aprovPointsDebt > 0 ? (
          <Text style={styles.pointsHint}>
            {formatInt(wallet.aprovPointsDebt)} pontos em dívida por uma avaliação removida. Os próximos ganhos pagam a dívida primeiro.
          </Text>
        ) : null}
        <Button
          label="Gastar pontos"
          icon={Store}
          tone="onBrand"
          onPress={() => navigation.navigate('MainTabs', { screen: 'ShopTab' })}
          style={styles.spendButton}
        />
      </View>

      <AccountStandingCard account={wallet.account} />

      {wallet.held.length > 0 ? <HeldRewards held={wallet.held} /> : null}

      <View style={styles.section}>
        <SectionHeader title="Moedas das empresas" />
        <Text style={styles.sectionHint}>
          Cada empresa parceira tem a sua moeda, que depois vira cupom com ela.
        </Text>
      </View>
    </View>
  );

  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={styles.content}
      data={balances}
      keyExtractor={(b) => b.companyId}
      ListHeaderComponent={header}
      ItemSeparatorComponent={() => <View style={styles.separator} />}
      renderItem={({ item }) => {
        if (!item.company) return null;
        const hasCoupons = item.couponCount > 0;
        return (
          <Pressable
            onPress={hasCoupons ? () => openCoupons(item.companyId) : undefined}
            disabled={!hasCoupons}
            accessibilityRole={hasCoupons ? 'button' : undefined}
            accessibilityLabel={
              hasCoupons ? `${item.company.coinName}, ver cupons` : item.company.coinName
            }
            style={({ pressed }) => [styles.coinRow, pressed && styles.coinRowPressed]}
          >
            <CoinBadge icon={item.company.coinIcon} color={item.company.coinColor} size="lg" />
            <View style={styles.coinText}>
              <Text style={styles.coinName} numberOfLines={1}>
                {item.company.coinName}
              </Text>
              <Text style={styles.companyName} numberOfLines={1}>
                {item.company.name}
              </Text>
            </View>
            <View style={styles.coinEnd}>
              <Text style={styles.coinAmount}>{formatInt(item.amount)}</Text>
              {item.debt > 0 ? <Text style={styles.coinDebt}>Dívida de {formatInt(item.debt)}</Text> : null}
              {hasCoupons ? (
                <View style={styles.couponsLink}>
                  <Text style={styles.couponsLinkText}>Ver cupons</Text>
                  <ChevronRight size={icon.size.sm} color={colors.primary} strokeWidth={icon.strokeWidth} />
                </View>
              ) : null}
            </View>
          </Pressable>
        );
      }}
      ListEmptyComponent={
        <EmptyState
          compact
          title="Nenhuma moeda ainda"
          description="Avalie itens de empresas parceiras para começar a juntar."
        />
      }
      showsVerticalScrollIndicator={false}
    />
  );
}

function HeldRewards({ held }: { held: HeldReward[] }) {
  return (
    <View>
      <View style={styles.section}>
        <SectionHeader title="A liberar" />
        <Text style={styles.sectionHint}>
          Moedas e pontos de avaliação caem na carteira depois de um prazo para denúncias.
        </Text>
      </View>
      <View style={styles.heldList}>
        {held.map((reward) => (
          <View key={reward.reviewId} style={styles.heldRow}>
            <Clock size={icon.size.md} color={colors.inkMuted} strokeWidth={icon.strokeWidth} />
            <View style={styles.coinText}>
              <Text style={styles.coinName} numberOfLines={1}>
                {reward.itemTitle ?? 'Item removido'}
              </Text>
              <Text style={styles.companyName} numberOfLines={1}>
                {[
                  reward.coins > 0 ? `${formatInt(reward.coins)} moedas` : null,
                  reward.aprovPoints > 0 ? `${formatInt(reward.aprovPoints)} pontos` : null,
                ]
                  .filter(Boolean)
                  .join(' e ')}
                {reward.companyName ? ` · ${reward.companyName}` : ''}
              </Text>
            </View>
            <Text style={styles.heldDate}>{formatMomentDayMonth(reward.releasesAt)}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function AccountStandingCard({ account }: { account: AccountStanding }) {
  if (account.strikes.length === 0 && !account.blockedUntil) return null;

  return (
    <View style={styles.standing}>
      <View style={styles.pointsRow}>
        <ShieldAlert size={icon.size.md} color={colors.disagree} strokeWidth={icon.strokeWidth} />
        <Text style={styles.standingTitle}>
          {account.blockedUntil
            ? `Sem avaliar e comentar até ${formatMomentDayMonth(account.blockedUntil)}`
            : `${account.strikes.length} de ${account.strikesToBlock} marcas na conta`}
        </Text>
      </View>
      <Text style={styles.standingText}>
        Cada denúncia procedente contra você vira uma marca, que vence em 90 dias. Com {account.strikesToBlock}{' '}
        marcas, a conta fica 7 dias sem avaliar nem comentar.
      </Text>
      {account.strikes.map((strike) => (
        <Text key={`${strike.target}-${strike.expiresAt}`} style={styles.standingItem}>
          {REPORT_REASON_LABEL[strike.reason]} em {strike.target === 'review' ? 'avaliação' : 'comentário'}, vence em{' '}
          {formatMomentDayMonth(strike.expiresAt)}
        </Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: space.lg, paddingBottom: space.xxl },
  pointsCard: {
    padding: space.xl,
    borderRadius: radius.card,
    backgroundColor: colors.primaryBright,
    gap: space.xs,
  },
  pointsRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  pointsLabel: {
    fontFamily: type.subtitle.family,
    fontSize: type.subtitle.size,
    lineHeight: type.subtitle.lineHeight,
    color: colors.surface,
  },
  pointsValue: {
    fontFamily: type.display.family,
    fontSize: type.display.size,
    lineHeight: type.display.lineHeight,
    color: colors.surface,
  },
  spendButton: { marginTop: space.md },
  pointsHint: {
    fontFamily: type.caption.family,
    fontSize: type.caption.size,
    lineHeight: type.caption.lineHeight,
    color: colors.valueDim,
  },
  section: { marginTop: space.xl, marginBottom: space.md },
  sectionHint: {
    marginTop: -space.sm,
    fontFamily: type.caption.family,
    fontSize: type.caption.size,
    lineHeight: type.caption.lineHeight,
    color: colors.inkMuted,
  },
  separator: { height: space.sm },
  heldList: { gap: space.sm },
  heldRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.md,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  heldDate: {
    fontFamily: type.numeric.family,
    fontSize: type.numeric.size,
    lineHeight: type.numeric.lineHeight,
    color: colors.inkMuted,
  },
  standing: {
    marginTop: space.lg,
    padding: space.lg,
    borderRadius: radius.card,
    backgroundColor: colors.disagreeDim,
    gap: space.sm,
  },
  standingTitle: {
    flex: 1,
    fontFamily: type.subtitle.family,
    fontSize: type.subtitle.size,
    lineHeight: type.subtitle.lineHeight,
    color: colors.ink,
  },
  standingText: {
    fontFamily: type.caption.family,
    fontSize: type.caption.size,
    lineHeight: type.caption.lineHeight,
    color: colors.inkMuted,
  },
  standingItem: {
    fontFamily: type.caption.family,
    fontSize: type.caption.size,
    lineHeight: type.caption.lineHeight,
    color: colors.ink,
  },
  coinRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.md,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  coinRowPressed: { backgroundColor: colors.surfaceAlt },
  coinText: { flex: 1 },
  coinEnd: { alignItems: 'flex-end', gap: space.xs },
  couponsLink: { flexDirection: 'row', alignItems: 'center' },
  couponsLinkText: {
    fontFamily: type.bodyBold.family,
    fontSize: type.caption.size,
    lineHeight: type.caption.lineHeight,
    color: colors.primary,
  },
  coinAmount: {
    fontFamily: type.numeric.family,
    fontSize: type.numeric.size,
    lineHeight: type.numeric.lineHeight,
    color: colors.ink,
  },
  coinDebt: {
    fontFamily: type.caption.family,
    fontSize: type.caption.size,
    lineHeight: type.caption.lineHeight,
    color: colors.disagree,
  },
  coinName: {
    fontFamily: type.bodyBold.family,
    fontSize: type.bodyBold.size,
    lineHeight: type.bodyBold.lineHeight,
    color: colors.ink,
  },
  companyName: {
    fontFamily: type.caption.family,
    fontSize: type.caption.size,
    lineHeight: type.caption.lineHeight,
    color: colors.inkMuted,
  },
});
