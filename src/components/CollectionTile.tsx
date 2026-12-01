import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { colors, lockedOpacity, radius, size, space, type } from '../theme';

type Props = {
  title: string;
  caption?: string;
  marker?: string;
  faded?: boolean;
  width: number;
  onPress?: () => void;
  accessibilityLabel?: string;
  children: ReactNode;
};

export function useCollectionTileWidth(): number {
  const { width } = useWindowDimensions();
  const columns = size.collectionColumns;
  return (width - space.lg * 2 - space.sm * (columns - 1)) / columns;
}

export function CollectionTile({ title, caption, marker, faded = false, width, onPress, accessibilityLabel, children }: Props) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={accessibilityLabel ?? title}
      style={({ pressed }) => [
        styles.tile,
        { width },
        marker ? styles.tileMarked : null,
        pressed && onPress ? styles.pressed : null,
      ]}
    >
      <View style={[styles.preview, faded && styles.faded]}>{children}</View>
      <Text style={[styles.title, faded && styles.titleFaded]} numberOfLines={2}>
        {title}
      </Text>
      {caption ? (
        <Text style={styles.caption} numberOfLines={2}>
          {caption}
        </Text>
      ) : null}
      {marker ? <Text style={styles.marker}>{marker}</Text> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    alignItems: 'center',
    gap: space.xs,
    padding: space.sm,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  tileMarked: { borderColor: colors.primary },
  pressed: { backgroundColor: colors.surfaceAlt },
  preview: { alignItems: 'center', justifyContent: 'center' },
  faded: { opacity: lockedOpacity },
  title: {
    textAlign: 'center',
    fontFamily: type.bodyBold.family,
    fontSize: type.caption.size,
    lineHeight: type.caption.lineHeight,
    color: colors.ink,
  },
  titleFaded: { color: colors.inkMuted },
  caption: {
    textAlign: 'center',
    fontFamily: type.micro.family,
    fontSize: type.micro.size,
    lineHeight: type.micro.lineHeight,
    color: colors.inkMuted,
  },
  marker: {
    fontFamily: type.micro.family,
    fontSize: type.micro.size,
    lineHeight: type.micro.lineHeight,
    color: colors.primary,
  },
});
