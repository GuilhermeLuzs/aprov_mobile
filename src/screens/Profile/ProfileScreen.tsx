import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import {
  Bookmark,
  LifeBuoy,
  LogOut,
  Menu,
  Receipt,
  Settings,
  UserPen,
  Wallet as WalletIcon,
} from 'lucide-react-native';
import {
  BadgeSheet,
  BottomSheet,
  BrandMark,
  EmptyState,
  LoadError,
  LoadingState,
  MenuRow,
  ProfileSummary,
  ReviewPost,
  TabButton,
  TopBar,
} from '../../components';
import { colors, icon, radius, size, space, type } from '../../theme';
import { xpPerLevel } from '../../mocks';
import { signOut, useCurrentUser } from '../../store/session';
import { featureBadge } from '../../queries/badges';
import { useMyItems } from '../../queries/catalog';
import { useProfile } from '../../queries/people';
import { useCustomerReviews, useReviewDisplay } from '../../queries/reviews';
import { totalCoins, useWallet } from '../../queries/wallet';
import { formatInt } from '../../utils/format';
import { levelProgress } from '../../utils/level';
import type { ProfileStackNavigation } from '../../navigation/types';
import type { Badge } from '../../types';
import { useOpenMedia } from '../Media/useOpenMedia';
import { OwnCollection, type CollectionShelf } from './Collection';

type ProfileTab = 'reviews' | 'collection';

export default function ProfileScreen() {
  const navigation = useNavigation<ProfileStackNavigation<'Profile'>>();
  const user = useCurrentUser();
  const display = useReviewDisplay();
  const openMedia = useOpenMedia();
  const [menuOpen, setMenuOpen] = useState(false);
  const [tab, setTab] = useState<ProfileTab>('reviews');
  const [shelf, setShelf] = useState<CollectionShelf>('skin');
  const [openBadge, setOpenBadge] = useState<Badge | null>(null);
  const [badgeError, setBadgeError] = useState<string | null>(null);
  const profile = useProfile(user.id).data;
  const reviews = useCustomerReviews(user.id);
  const wallet = useWallet(menuOpen);
  const saved = useMyItems('saved', menuOpen).data?.total ?? 0;
  const purchased = useMyItems('purchased', menuOpen).data?.total ?? 0;

  const reviewCount = profile?.user.reviewCount ?? 0;
  const progress = levelProgress(profile?.user.xp ?? user.xp, xpPerLevel);
  const coinTotal = totalCoins(wallet);

  const openFromMenu = (open: () => void) => {
    setMenuOpen(false);
    open();
  };

  const showBadge = (badge: Badge) => {
    setBadgeError(null);
    setOpenBadge(badge);
  };

  const seeAllBadges = () => {
    setShelf('badge');
    setTab('collection');
  };

  const toggleFeatured = async (badge: Badge) => {
    if (!badge.id) return;
    const error = await featureBadge(badge.id, !badge.featured);
    if (error) {
      setBadgeError(error);
      return;
    }
    setOpenBadge(null);
  };

  const header = (
    <View style={styles.header}>
      <ProfileSummary
        user={{ ...user, badges: profile?.user.badges ?? [] }}
        level={progress.level}
        reviews={reviewCount}
        agreements={profile?.user.agreementsReceived ?? 0}
        followers={profile?.followerCount ?? 0}
        following={profile?.followingCount ?? 0}
        onPressFollowers={() => navigation.navigate('FollowList', { userId: user.id, kind: 'followers' })}
        onPressFollowing={() => navigation.navigate('FollowList', { userId: user.id, kind: 'following' })}
        emptyBadgesText={
          (profile?.user.badgeCount ?? 0) > 0
            ? 'Nenhuma badge em destaque. Escolha até 3 na aba Coleção.'
            : 'Nenhuma badge ainda. Elas chegam conforme você avalia itens das empresas parceiras.'
        }
        onPressBadge={showBadge}
        onSeeMoreBadges={seeAllBadges}
      >
        <View style={styles.level}>
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${progress.progress * 100}%` }]} />
          </View>
          <Text style={styles.levelText}>
            {formatInt(progress.xpInLevel)}/{formatInt(xpPerLevel)} XP · faltam{' '}
            {formatInt(progress.xpToNext)} para o nível {progress.level + 1}
          </Text>
        </View>
      </ProfileSummary>

      <View style={styles.tabs} accessibilityRole="tablist">
        <TabButton label={`Avaliações · ${formatInt(reviewCount)}`} active={tab === 'reviews'} onPress={() => setTab('reviews')} />
        <TabButton label="Coleção" active={tab === 'collection'} onPress={() => setTab('collection')} />
      </View>
    </View>
  );

  return (
    <View style={styles.screen}>
      <TopBar style={styles.topRow}>
        <BrandMark />
        <Text style={styles.handle} numberOfLines={1}>
          {user.handle}
        </Text>
        <Pressable
          style={styles.menuButton}
          onPress={() => setMenuOpen(true)}
          hitSlop={space.sm}
          accessibilityRole="button"
          accessibilityLabel="Abrir menu do perfil"
        >
          <Menu size={icon.size.lg} color={colors.ink} strokeWidth={icon.strokeWidth} />
        </Pressable>
      </TopBar>
      <FlatList
        style={styles.list}
        contentContainerStyle={styles.content}
        data={tab === 'reviews' ? reviews.entries : []}
        keyExtractor={(entry) => entry.review.id}
        ListHeaderComponent={header}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        renderItem={({ item: { review, product, company } }) => {
          if (!company) return null;
          return (
            <View style={styles.gutter}>
              <ReviewPost
                {...display(review)}
                author={user}
                product={product}
                company={company}
                showAuthor={false}
                onPressProduct={() => navigation.navigate('ProductDetails', { productId: product.id })}
                onPressBody={() => navigation.navigate('ReviewDetails', { reviewId: review.id })}
                onOpenMedia={(index) => openMedia({ kind: 'customer', customerId: user.id }, review.id, index)}
              />
            </View>
          );
        }}
        ListEmptyComponent={
          <View style={styles.gutter}>
            {tab === 'collection' ? (
              <OwnCollection user={user} shelf={shelf} onChangeShelf={setShelf} />
            ) : reviews.isPending ? (
              <LoadingState />
            ) : reviews.isError ? (
              <LoadError compact onRetry={() => void reviews.refetch()} />
            ) : (
              <EmptyState
                compact
                title="Você ainda não avaliou nada"
                description="Suas avaliações publicadas aparecem aqui."
                action={{
                  label: 'Explorar itens',
                  onPress: () => navigation.navigate('MainTabs', { screen: 'HomeTab', params: { screen: 'Home' } }),
                }}
              />
            )}
          </View>
        }
        ListFooterComponent={tab === 'reviews' && reviews.isFetchingNextPage ? <LoadingState /> : null}
        onEndReached={() => {
          if (tab === 'reviews' && reviews.hasNextPage && !reviews.isFetchingNextPage) void reviews.fetchNextPage();
        }}
        showsVerticalScrollIndicator={false}
      />

      <BottomSheet
        visible={menuOpen}
        title="Menu"
        closeLabel="Fechar menu"
        onClose={() => setMenuOpen(false)}
      >
        <View style={styles.menuList}>
          <MenuRow
            Icon={UserPen}
            label="Editar perfil"
            detail="Foto, nome, @ e bio"
            onPress={() => openFromMenu(() => navigation.navigate('EditProfile'))}
          />
          <MenuRow
            Icon={WalletIcon}
            label="Carteira"
            detail={`${formatInt(wallet.aprovPoints)} pontos APROV · ${formatInt(coinTotal)} ${coinTotal === 1 ? 'moeda' : 'moedas'}`}
            onPress={() => openFromMenu(() => navigation.navigate('Wallet'))}
          />
          <MenuRow
            Icon={Bookmark}
            label="Itens salvos"
            detail={`${formatInt(saved)} ${saved === 1 ? 'item' : 'itens'}`}
            onPress={() => openFromMenu(() => navigation.navigate('ItemList', { kind: 'saved' }))}
          />
          <MenuRow
            Icon={Receipt}
            label="Itens comprados"
            detail={`${formatInt(purchased)} ${purchased === 1 ? 'item' : 'itens'}`}
            onPress={() => openFromMenu(() => navigation.navigate('ItemList', { kind: 'purchased' }))}
          />
          <MenuRow
            Icon={Settings}
            label="Configurações"
            detail="Interesses e conta"
            onPress={() => openFromMenu(() => navigation.navigate('Settings'))}
          />
          <MenuRow
            Icon={LifeBuoy}
            label="Ajuda e suporte"
            detail="Fale com a equipe da APROV"
            onPress={() => openFromMenu(() => navigation.navigate('Support'))}
          />
          <MenuRow
            Icon={LogOut}
            label="Sair"
            detail={user.handle}
            onPress={() =>
              openFromMenu(() => {
                signOut();
                navigation.getParent()?.getParent()?.reset({ index: 0, routes: [{ name: 'Login' }] });
              })
            }
          />
        </View>
      </BottomSheet>

      {openBadge ? (
        <BadgeSheet
          badge={openBadge}
          error={badgeError}
          onClose={() => setOpenBadge(null)}
          onToggleFeatured={() => void toggleFeatured(openBadge)}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  list: { flex: 1 },
  content: { paddingTop: space.lg, paddingBottom: space.xxl },
  gutter: { paddingHorizontal: space.lg },
  header: { paddingHorizontal: space.lg },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
  handle: {
    flex: 1,
    fontFamily: type.subtitle.family,
    fontSize: type.subtitle.size,
    lineHeight: type.subtitle.lineHeight,
    color: colors.ink,
  },
  menuButton: {
    width: size.control,
    height: size.control,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  level: { marginTop: space.lg, gap: space.xs },
  track: {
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
  levelText: {
    fontFamily: type.caption.family,
    fontSize: type.caption.size,
    lineHeight: type.caption.lineHeight,
    color: colors.inkMuted,
  },
  tabs: {
    flexDirection: 'row',
    gap: space.xl,
    marginTop: space.lg,
    marginBottom: space.lg,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  separator: { height: space.md },
  menuList: { paddingHorizontal: space.lg, paddingVertical: space.md, gap: space.xs },
});
