import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Flag, QrCode } from 'lucide-react-native';
import { colors, icon, radius, size, space, type } from '../theme';
import type { Company, Product, Review, User } from '../types';
import { isAnonymousAuthor } from '../store/session';
import { formatRelativeTime } from '../utils/date';
import { UserAvatar } from './UserAvatar';
import { Chip } from './Chip';
import { MediaCarousel } from './MediaCarousel';
import { StarRating } from './StarRating';
import { VoteBar, type VoteState } from './VoteBar';

type Props = {
  review: Review;
  author: User;
  product: Product;
  company: Company;
  showProduct?: boolean;
  showAuthor?: boolean;
  highlight?: string;
  vote?: VoteState;
  onVote?: (choice: 'agree' | 'disagree') => void;
  onPressAuthor?: () => void;
  onPressProduct?: () => void;
  onPressBody?: () => void;
  onOpenMedia?: (index: number) => void;
  onReport?: () => void;
};

export function ReviewPost({
  review,
  author,
  product,
  company,
  showProduct = true,
  showAuthor = true,
  highlight,
  vote = null,
  onVote,
  onPressAuthor,
  onPressProduct,
  onPressBody,
  onOpenMedia,
  onReport,
}: Props) {
  const hasTags = review.positiveTags.length + review.negativeTags.length > 0;
  const comment = review.comment.trim();

  const reportButton = onReport ? (
    <Pressable
      onPress={onReport}
      hitSlop={space.sm}
      accessibilityRole="button"
      accessibilityLabel="Denunciar avaliação"
      style={styles.reportButton}
    >
      <Flag size={icon.size.md} color={colors.inkMuted} strokeWidth={icon.strokeWidth} />
    </Pressable>
  ) : null;

  return (
    <View style={styles.post}>
      {showAuthor ? (
        <View style={styles.header}>
          <Pressable
            style={styles.author}
            onPress={onPressAuthor}
            disabled={!onPressAuthor}
            accessibilityRole={onPressAuthor ? 'link' : undefined}
            accessibilityLabel={onPressAuthor ? `Ver perfil de ${author.name}` : undefined}
          >
            <UserAvatar user={author} size="md" bordered />
            <View style={styles.headerText}>
              <Text style={styles.name} numberOfLines={1}>
                {author.name}
              </Text>
              <Text style={styles.sub} numberOfLines={1}>
                {isAnonymousAuthor(author.id) ? '' : `Nível ${author.level} · `}
                {formatRelativeTime(review.createdAt)}
                {review.editedAt ? ' · editada' : ''}
              </Text>
            </View>
          </Pressable>
          {highlight ? <Chip label={highlight} size="sm" selected /> : null}
          {reportButton}
        </View>
      ) : null}

      <View style={styles.contextRow}>
        <Pressable
          style={styles.context}
          onPress={onPressProduct}
          disabled={!onPressProduct}
          accessibilityRole={onPressProduct ? 'link' : undefined}
          accessibilityLabel={onPressProduct ? `Abrir ${product.title}` : undefined}
        >
          {showProduct ? (
            <Text style={styles.contextText} numberOfLines={2}>
              avaliou <Text style={styles.contextStrong}>{product.title}</Text> · {company.name}
            </Text>
          ) : null}
          <View style={styles.ratingRow}>
            <StarRating value={review.averageRating} size="sm" showValue />
            {review.verified ? (
              <View style={styles.verified} accessibilityLabel="Item verificado pelo QR code">
                <QrCode size={icon.size.sm} color={colors.agree} strokeWidth={icon.strokeWidth} />
                <Text style={styles.verifiedText}>Item verificado</Text>
              </View>
            ) : null}
          </View>
        </Pressable>
        {showAuthor ? null : reportButton}
      </View>

      {review.media.length > 0 ? <MediaCarousel media={review.media} onOpen={onOpenMedia} /> : null}

      <Pressable
        onPress={onPressBody}
        disabled={!onPressBody}
        accessibilityRole={onPressBody ? 'button' : undefined}
        accessibilityLabel={onPressBody ? 'Abrir avaliação' : undefined}
      >
        {hasTags ? (
          <View style={styles.tags}>
            {review.positiveTags.map((t) => (
              <Chip key={t.id} label={t.label} variant="positive" size="sm" />
            ))}
            {review.negativeTags.map((t) => (
              <Chip key={t.id} label={t.label} variant="negative" size="sm" />
            ))}
          </View>
        ) : null}

        {comment !== '' ? (
          <Text style={[styles.comment, hasTags && styles.commentSpaced]} numberOfLines={4}>
            {comment}
          </Text>
        ) : null}
      </Pressable>

      <VoteBar
        agreements={review.agreements}
        disagreements={review.disagreements}
        comments={review.commentCount}
        active={vote}
        onAgree={onVote && (() => onVote('agree'))}
        onDisagree={onVote && (() => onVote('disagree'))}
        onComments={onPressBody}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  post: {
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: space.lg,
    gap: space.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
  author: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
  headerText: { flex: 1 },
  name: {
    fontFamily: type.bodyBold.family,
    fontSize: type.bodyBold.size,
    lineHeight: type.bodyBold.lineHeight,
    color: colors.ink,
  },
  sub: {
    fontFamily: type.caption.family,
    fontSize: type.caption.size,
    lineHeight: type.caption.lineHeight,
    color: colors.inkMuted,
  },
  contextRow: { flexDirection: 'row', alignItems: 'flex-start', gap: space.sm },
  reportButton: {
    width: size.control,
    height: size.control,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  context: { flex: 1, gap: space.xs },
  ratingRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: space.sm },
  verified: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    paddingHorizontal: space.sm,
    paddingVertical: space.xs,
    borderRadius: radius.pill,
    backgroundColor: colors.agreeDim,
  },
  verifiedText: {
    fontFamily: type.micro.family,
    fontSize: type.micro.size,
    lineHeight: type.micro.lineHeight,
    color: colors.agree,
  },
  contextText: {
    fontFamily: type.body.family,
    fontSize: type.body.size,
    lineHeight: type.body.lineHeight,
    color: colors.inkMuted,
  },
  contextStrong: {
    fontFamily: type.bodyBold.family,
    color: colors.ink,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space.xs,
  },
  comment: {
    fontFamily: type.body.family,
    fontSize: type.body.size,
    lineHeight: type.body.lineHeight,
    color: colors.ink,
  },
  commentSpaced: { marginTop: space.sm },
});
