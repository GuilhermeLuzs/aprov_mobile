import { useState, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Lock } from 'lucide-react-native';
import {
  Avatar,
  BadgeCard,
  BadgeSheet,
  Chip,
  CoinBadge,
  CollectionTile,
  LoadError,
  LoadingState,
  MauricioMascot,
  useCollectionTileWidth,
} from '../../components';
import { featureBadge, useBadgeCollection, useCustomerCollection } from '../../queries/badges';
import { unequipAccessory, useAccessoryCatalog } from '../../store/accessories';
import { colors, icon, size, space, type } from '../../theme';
import type { Accessory, AvatarFrame, Badge, BadgeCompany, CollectionVisibility, MauricioSkin, User } from '../../types';
import { useAccessorySheet } from '../Shop/useAccessorySheet';

export type CollectionShelf = 'skin' | 'frame' | 'badge';

const SHELVES: { key: CollectionShelf; label: string }[] = [
  { key: 'skin', label: 'Skins' },
  { key: 'frame', label: 'Molduras' },
  { key: 'badge', label: 'Badges' },
];

const DEFAULT_SKIN: MauricioSkin = 'mauricio';
const DEFAULT_SKIN_NAME = 'Maurício';
const IN_USE = 'Em uso';

type BadgeGroups = { platform: Badge[]; companies: { company: BadgeCompany; badges: Badge[] }[] };

function Grid({ children }: { children: ReactNode }) {
  return <View style={styles.grid}>{children}</View>;
}

function ShelfChips({ shelf, onChange }: { shelf: CollectionShelf; onChange: (shelf: CollectionShelf) => void }) {
  return (
    <View style={styles.chips}>
      {SHELVES.map((item) => (
        <Chip key={item.key} label={item.label} selected={shelf === item.key} onPress={() => onChange(item.key)} size="sm" />
      ))}
    </View>
  );
}

function SkinTile({ name, skin, marker, width, onPress }: { name: string; skin: MauricioSkin; marker?: string; width: number; onPress?: () => void }) {
  return (
    <CollectionTile title={name} marker={marker} width={width} onPress={onPress}>
      <MauricioMascot skin={skin} size={size.accessoryPreview.card} />
    </CollectionTile>
  );
}

function FrameTile({ name, user, frame, marker, width, onPress }: { name: string; user: User; frame?: AvatarFrame; marker?: string; width: number; onPress?: () => void }) {
  return (
    <CollectionTile title={name} marker={marker} width={width} onPress={onPress}>
      <Avatar uri={user.avatarUri} name={user.name} size="lg" frame={frame} />
    </CollectionTile>
  );
}

type Owned = { accessories: Accessory[]; ownedIds: string[]; equippedSkinId: string | null; equippedFrameId: string | null };

function SkinShelf({ owned, width, onPressDefault, onPressItem }: { owned: Owned; width: number; onPressDefault?: () => void; onPressItem?: (item: Accessory) => void }) {
  const skins = owned.accessories.filter((item) => item.kind === 'skin' && owned.ownedIds.includes(item.id));
  return (
    <Grid>
      <SkinTile
        name={DEFAULT_SKIN_NAME}
        skin={DEFAULT_SKIN}
        marker={owned.equippedSkinId === null ? IN_USE : undefined}
        width={width}
        onPress={onPressDefault}
      />
      {skins.map((item) =>
        item.kind === 'skin' ? (
          <SkinTile
            key={item.id}
            name={item.name}
            skin={item.skin}
            marker={owned.equippedSkinId === item.id ? IN_USE : undefined}
            width={width}
            onPress={onPressItem ? () => onPressItem(item) : undefined}
          />
        ) : null,
      )}
    </Grid>
  );
}

function FrameShelf({ owned, user, width, onPressNone, onPressItem }: { owned: Owned; user: User; width: number; onPressNone?: () => void; onPressItem?: (item: Accessory) => void }) {
  const frames = owned.accessories.filter((item) => item.kind === 'frame' && owned.ownedIds.includes(item.id));
  return (
    <Grid>
      <FrameTile
        name="Sem moldura"
        user={user}
        marker={owned.equippedFrameId === null ? IN_USE : undefined}
        width={width}
        onPress={onPressNone}
      />
      {frames.map((item) =>
        item.kind === 'frame' ? (
          <FrameTile
            key={item.id}
            name={item.name}
            user={user}
            frame={item.frame}
            marker={owned.equippedFrameId === item.id ? IN_USE : undefined}
            width={width}
            onPress={onPressItem ? () => onPressItem(item) : undefined}
          />
        ) : null,
      )}
    </Grid>
  );
}

function pickBadges(groups: BadgeGroups, earned: boolean): BadgeGroups {
  return {
    platform: groups.platform.filter((badge) => badge.earned === earned),
    companies: groups.companies
      .map((entry) => ({ ...entry, badges: entry.badges.filter((badge) => badge.earned === earned) }))
      .filter((entry) => entry.badges.length > 0),
  };
}

function hasBadges(groups: BadgeGroups): boolean {
  return groups.platform.length > 0 || groups.companies.length > 0;
}

function BadgeGroupList({ groups, width, onPress }: { groups: BadgeGroups; width: number; onPress: (badge: Badge) => void }) {
  return (
    <>
      {groups.platform.length > 0 ? (
        <View style={styles.group}>
          <Text style={styles.groupLabel}>Gerais</Text>
          <Grid>
            {groups.platform.map((badge) => (
              <BadgeCard key={badge.slug} badge={badge} width={width} onPress={() => onPress(badge)} />
            ))}
          </Grid>
        </View>
      ) : null}
      {groups.companies.map(({ company, badges }) => (
        <View key={company.id} style={styles.group}>
          <View style={styles.companyHeading}>
            <CoinBadge icon={company.coinIcon} color={company.coinColor} size="sm" />
            <Text style={styles.groupLabel} numberOfLines={1}>
              {company.name}
            </Text>
          </View>
          <Grid>
            {badges.map((badge) => (
              <BadgeCard key={badge.slug} badge={badge} width={width} onPress={() => onPress(badge)} />
            ))}
          </Grid>
        </View>
      ))}
    </>
  );
}

function BadgeShelf({ groups, width, emptyText, onPress }: { groups: BadgeGroups; width: number; emptyText: string; onPress: (badge: Badge) => void }) {
  const earned = pickBadges(groups, true);
  return (
    <View style={styles.groups}>
      {hasBadges(earned) ? (
        <BadgeGroupList groups={earned} width={width} onPress={onPress} />
      ) : (
        <Text style={styles.hint}>{emptyText}</Text>
      )}
    </View>
  );
}

function NextBadges({ groups, width, onPress }: { groups: BadgeGroups; width: number; onPress: (badge: Badge) => void }) {
  const next = pickBadges(groups, false);
  if (!hasBadges(next)) return null;
  return (
    <View style={styles.groups}>
      <View style={styles.group}>
        <Text style={styles.groupTitle}>Próximas conquistas</Text>
        <Text style={styles.hint}>A próxima badge de cada família e quanto falta para ela.</Text>
      </View>
      <BadgeGroupList groups={next} width={width} onPress={onPress} />
    </View>
  );
}

function findBadge(groups: BadgeGroups, badge: Badge): Badge | undefined {
  return [...groups.platform, ...groups.companies.flatMap((entry) => entry.badges)].find(
    (item) => item.slug === badge.slug && item.company?.id === badge.company?.id,
  );
}

type OwnProps = { user: User; shelf: CollectionShelf; onChangeShelf: (shelf: CollectionShelf) => void };

export function OwnCollection({ user, shelf, onChangeShelf }: OwnProps) {
  const width = useCollectionTileWidth();
  const catalog = useAccessoryCatalog();
  const { openAccessory, sheet } = useAccessorySheet();
  const badges = useBadgeCollection(shelf === 'badge');
  const [openBadge, setOpenBadge] = useState<Badge | null>(null);
  const [badgeError, setBadgeError] = useState<string | null>(null);

  const equippedSkin = catalog.accessories.find((item) => item.kind === 'skin' && item.skin === catalog.equippedSkin);
  const owned: Owned = {
    accessories: catalog.accessories,
    ownedIds: catalog.ownedIds,
    equippedSkinId: equippedSkin?.id ?? null,
    equippedFrameId: catalog.equippedFrameId,
  };

  const showBadge = (badge: Badge) => {
    setBadgeError(null);
    setOpenBadge(badge);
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

  const badgeShelf = badges.isPending ? (
    <LoadingState />
  ) : badges.isError || !badges.data ? (
    <LoadError compact onRetry={() => void badges.refetch()} />
  ) : (
    <>
      <Text style={styles.hint}>Toque numa badge para destacar no perfil. Até 3 ficam em destaque.</Text>
      <BadgeShelf
        groups={badges.data}
        width={width}
        emptyText="Nenhuma badge ainda. Elas chegam conforme você avalia itens das empresas parceiras."
        onPress={showBadge}
      />
      <NextBadges groups={badges.data} width={width} onPress={showBadge} />
    </>
  );

  const current = openBadge && badges.data ? findBadge(badges.data, openBadge) ?? openBadge : openBadge;

  return (
    <View style={styles.collection}>
      <ShelfChips shelf={shelf} onChange={onChangeShelf} />

      {shelf !== 'badge' ? (
        <Text style={styles.hint}>
          Veja e compre mais {shelf === 'skin' ? 'skins' : 'molduras'} na Loja.
        </Text>
      ) : null}

      {shelf === 'badge' ? (
        badgeShelf
      ) : catalog.loading ? (
        <LoadingState />
      ) : shelf === 'skin' ? (
        <SkinShelf owned={owned} width={width} onPressDefault={() => void unequipAccessory('skin')} onPressItem={(item) => openAccessory(item.id)} />
      ) : (
        <FrameShelf owned={owned} user={user} width={width} onPressNone={() => void unequipAccessory('frame')} onPressItem={(item) => openAccessory(item.id)} />
      )}

      {sheet}
      {current ? (
        <BadgeSheet
          badge={current}
          error={badgeError}
          onClose={() => setOpenBadge(null)}
          onToggleFeatured={() => void toggleFeatured(current)}
        />
      ) : null}
    </View>
  );
}

type VisitorProps = {
  user: User;
  canView: boolean;
  visibility: CollectionVisibility;
  equipped: { skinId: string | null; frameId: string | null };
  shelf: CollectionShelf;
  onChangeShelf: (shelf: CollectionShelf) => void;
};

export function VisitorCollection({ user, canView, visibility, equipped, shelf, onChangeShelf }: VisitorProps) {
  const width = useCollectionTileWidth();
  const catalog = useAccessoryCatalog();
  const collection = useCustomerCollection(user.id, canView);
  const [openBadge, setOpenBadge] = useState<Badge | null>(null);
  const firstName = user.name.split(' ')[0];

  if (!canView) {
    const skin = catalog.accessories.find((item) => item.id === equipped.skinId);
    const frame = catalog.accessories.find((item) => item.id === equipped.frameId);
    return (
      <View style={styles.collection}>
        <View style={styles.privateNote}>
          <Lock size={icon.size.sm} color={colors.inkMuted} strokeWidth={icon.strokeWidth} />
          <Text style={styles.hint}>
            {visibility === 'followers'
              ? `A coleção completa de ${firstName} fica aberta só para quem segue.`
              : `${firstName} deixou a coleção completa só para si.`}
          </Text>
        </View>
        <View style={styles.group}>
          <Text style={styles.groupTitle}>Em uso</Text>
          <Grid>
            {skin?.kind === 'skin' ? (
              <SkinTile name={skin.name} skin={skin.skin} width={width} />
            ) : (
              <SkinTile name={DEFAULT_SKIN_NAME} skin={DEFAULT_SKIN} width={width} />
            )}
            {frame?.kind === 'frame' ? <FrameTile name={frame.name} user={user} frame={frame.frame} width={width} /> : null}
          </Grid>
        </View>
      </View>
    );
  }

  const owned: Owned = {
    accessories: catalog.accessories,
    ownedIds: collection.data?.ownedAccessoryIds ?? [],
    equippedSkinId: equipped.skinId,
    equippedFrameId: equipped.frameId,
  };

  return (
    <View style={styles.collection}>
      <ShelfChips shelf={shelf} onChange={onChangeShelf} />

      {collection.isPending || catalog.loading ? (
        <LoadingState />
      ) : collection.isError || !collection.data ? (
        <LoadError compact onRetry={() => void collection.refetch()} />
      ) : shelf === 'skin' ? (
        <SkinShelf owned={owned} width={width} />
      ) : shelf === 'frame' ? (
        <FrameShelf owned={owned} user={user} width={width} />
      ) : (
        <BadgeShelf
          groups={collection.data}
          width={width}
          emptyText={`${firstName} ainda não tem badges.`}
          onPress={setOpenBadge}
        />
      )}

      {openBadge ? <BadgeSheet badge={openBadge} onClose={() => setOpenBadge(null)} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  collection: { gap: space.lg },
  chips: { flexDirection: 'row', gap: space.sm },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  groups: { gap: space.xl },
  group: { gap: space.sm },
  companyHeading: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  privateNote: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  groupLabel: {
    flexShrink: 1,
    fontFamily: type.bodyBold.family,
    fontSize: type.bodyBold.size,
    lineHeight: type.bodyBold.lineHeight,
    color: colors.ink,
  },
  groupTitle: {
    flexShrink: 1,
    fontFamily: type.subtitle.family,
    fontSize: type.subtitle.size,
    lineHeight: type.subtitle.lineHeight,
    color: colors.ink,
  },
  hint: {
    flexShrink: 1,
    fontFamily: type.caption.family,
    fontSize: type.caption.size,
    lineHeight: type.caption.lineHeight,
    color: colors.inkMuted,
  },
});
