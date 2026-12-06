import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, radius, space, type } from '../theme';
import type { CouponRedemption } from '../types';
import { formatDayMonth, formatRelativeTime, isPastDay } from '../utils/date';
import { BottomSheet } from './BottomSheet';

type Props = {
  redemptions: CouponRedemption[];
  onClose: () => void;
};

export function RedemptionsSheet({ redemptions, onClose }: Props) {
  return (
    <BottomSheet visible title="Meus cupons" closeLabel="Fechar" onClose={onClose}>
      <ScrollView contentContainerStyle={styles.content}>
        {redemptions.length === 0 ? (
          <Text style={styles.empty}>Nenhum cupom resgatado ainda.</Text>
        ) : (
          redemptions.map((redemption) => {
            const expired = redemption.validUntil !== null && isPastDay(redemption.validUntil);
            return (
              <View key={redemption.id} style={styles.row}>
                <Text style={styles.title} numberOfLines={1}>
                  {redemption.title}
                </Text>
                <Text style={styles.caption} numberOfLines={1}>
                  {redemption.companyName} · resgatado {formatRelativeTime(redemption.redeemedAt)}
                </Text>
                {redemption.description ? <Text style={styles.caption}>{redemption.description}</Text> : null}
                <Text style={[styles.code, expired && styles.codeExpired]} selectable>
                  {redemption.code}
                </Text>
                {redemption.validUntil ? (
                  <Text style={[styles.validity, expired && styles.expired]}>
                    {expired ? `Vencido em ${formatDayMonth(redemption.validUntil)}` : `Válido até ${formatDayMonth(redemption.validUntil)}`}
                  </Text>
                ) : null}
              </View>
            );
          })
        )}
      </ScrollView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  content: { padding: space.lg, gap: space.sm },
  empty: {
    textAlign: 'center',
    fontFamily: type.body.family,
    fontSize: type.body.size,
    lineHeight: type.body.lineHeight,
    color: colors.inkMuted,
  },
  row: {
    padding: space.md,
    gap: space.xs,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  title: {
    fontFamily: type.bodyBold.family,
    fontSize: type.bodyBold.size,
    lineHeight: type.bodyBold.lineHeight,
    color: colors.ink,
  },
  caption: {
    fontFamily: type.caption.family,
    fontSize: type.caption.size,
    lineHeight: type.caption.lineHeight,
    color: colors.inkMuted,
  },
  code: {
    fontFamily: type.numeric.family,
    fontSize: type.numeric.size,
    lineHeight: type.numeric.lineHeight,
    color: colors.primary,
  },
  codeExpired: {
    color: colors.inkMuted,
    textDecorationLine: 'line-through',
  },
  validity: {
    fontFamily: type.micro.family,
    fontSize: type.micro.size,
    lineHeight: type.micro.lineHeight,
    color: colors.inkMuted,
  },
  expired: {
    color: colors.disagree,
  },
});
