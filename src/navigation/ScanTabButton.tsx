import { Pressable, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { ScanQrCode } from 'lucide-react-native';
import { colors, icon, radius, size } from '../theme';

export function ScanTabButton() {
  const navigation = useNavigation();

  return (
    <View style={styles.slot}>
      <Pressable
        onPress={() => navigation.navigate('QrScanner')}
        accessibilityRole="button"
        accessibilityLabel="Ler QR code de um item"
        style={({ pressed }) => [styles.button, pressed && styles.pressed]}
      >
        <ScanQrCode size={icon.size.lg} color={colors.surface} strokeWidth={icon.strokeWidth} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  slot: { flex: 1, alignItems: 'center' },
  button: {
    width: size.scanTab.button,
    height: size.scanTab.button,
    marginTop: -size.scanTab.lift,
    borderRadius: radius.pill,
    borderWidth: size.scanTab.ring,
    borderColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },
  pressed: { backgroundColor: colors.primaryPress },
});
