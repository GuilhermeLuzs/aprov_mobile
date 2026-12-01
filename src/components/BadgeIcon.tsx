import { Image, StyleSheet, View } from 'react-native';
import { badgeTierPalette, colors, icon, lockedOpacity, size } from '../theme';
import type { Badge } from '../types';
import { badgeIcon } from './badgeArt';

type Props = {
  badge: Badge;
  variant: keyof typeof size.badgeIcon;
};

export function BadgeIcon({ badge, variant }: Props) {
  const Icon = badgeIcon(badge.group);
  const { box, icon: iconPx, logo } = size.badgeIcon[variant];
  const tier = badgeTierPalette[badge.tier];
  const fg = badge.earned ? tier.fg : colors.inkFaint;
  const bg = badge.earned ? tier.bg : colors.surfaceAlt;
  const logoUri = badge.company?.logoUri;

  return (
    <View
      style={{ width: box, height: box }}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <View style={[styles.circle, { width: box, height: box, backgroundColor: bg, borderColor: fg }]}>
        <Icon size={iconPx} color={fg} strokeWidth={icon.strokeWidth} />
      </View>
      {logoUri ? (
        <Image
          source={{ uri: logoUri }}
          style={[
            styles.logo,
            { width: logo, height: logo, borderColor: fg },
            !badge.earned && { opacity: lockedOpacity },
          ]}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: size.badgeIcon.sheet.box,
    borderWidth: size.badgeBorder.ring,
  },
  logo: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    borderRadius: size.badgeIcon.sheet.box,
    borderWidth: size.badgeBorder.logo,
    backgroundColor: colors.surface,
  },
});
