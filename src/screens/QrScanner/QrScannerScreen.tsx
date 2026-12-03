import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CameraView, useCameraPermissions, type BarcodeScanningResult } from 'expo-camera';
import { X } from 'lucide-react-native';
import { ApiError, apiResolveQrCode, qrTokenFrom } from '../../api';
import { Button } from '../../components';
import type { RootStackParamList } from '../../navigation/types';
import { colors, icon, radius, size, space, type } from '../../theme';

type Status = { kind: 'scanning' } | { kind: 'checking' } | { kind: 'error'; message: string };

const WRONG_ITEM = 'Este QR code é de outro item. Procure o código do item que você quer avaliar.';
const NOT_APROV = 'Este QR code não é de um item da APROV.';

export default function QrScannerScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList, 'QrScanner'>>();
  const route = useRoute<RouteProp<RootStackParamList, 'QrScanner'>>();
  const expectedItemId = route.params?.productId ?? null;
  const [permission, requestPermission] = useCameraPermissions();
  const [status, setStatus] = useState<Status>({ kind: 'scanning' });
  const handling = useRef(false);

  const onScanned = async ({ data }: BarcodeScanningResult) => {
    if (handling.current) return;
    handling.current = true;

    const token = qrTokenFrom(data);
    if (!token) {
      setStatus({ kind: 'error', message: NOT_APROV });
      return;
    }

    setStatus({ kind: 'checking' });
    try {
      const resolved = await apiResolveQrCode(token);
      const productId = String(resolved.itemId);
      if (expectedItemId && expectedItemId !== productId) {
        setStatus({ kind: 'error', message: WRONG_ITEM });
        return;
      }
      navigation.replace('CreateReview', { productId, qrToken: token });
    } catch (error) {
      setStatus({
        kind: 'error',
        message: error instanceof ApiError ? error.message : 'Não deu para conferir o QR code agora. Tente de novo.',
      });
    }
  };

  const scanAgain = () => {
    handling.current = false;
    setStatus({ kind: 'scanning' });
  };

  if (!permission) return <View style={styles.root} />;

  if (!permission.granted) {
    return (
      <View style={[styles.root, styles.permission, { paddingTop: insets.top + space.xl }]}>
        <Text style={styles.permissionTitle}>A APROV precisa da sua câmera</Text>
        <Text style={styles.permissionBody}>
          É com ela que você lê o QR code do item, na embalagem, no balcão ou no cardápio.
        </Text>
        <Button label="Permitir câmera" tone="onBrand" onPress={requestPermission} fullWidth />
        <Button label="Agora não" variant="text" tone="onBrand" onPress={() => navigation.goBack()} fullWidth />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
        onBarcodeScanned={status.kind === 'scanning' ? onScanned : undefined}
      />

      <View style={styles.windowLayer} pointerEvents="none">
        <View style={styles.window}>
          <View style={[styles.corner, styles.topLeft]} />
          <View style={[styles.corner, styles.topRight]} />
          <View style={[styles.corner, styles.bottomLeft]} />
          <View style={[styles.corner, styles.bottomRight]} />
        </View>
      </View>

      <View style={[styles.topBar, { paddingTop: insets.top + space.sm }]}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={styles.close}
          hitSlop={space.sm}
          accessibilityRole="button"
          accessibilityLabel="Fechar leitor de QR code"
        >
          <X size={icon.size.lg} color={colors.surface} strokeWidth={icon.strokeWidth} />
        </Pressable>
      </View>

      <View style={[styles.bottom, { paddingBottom: insets.bottom + space.lg }]}>
        <View style={styles.bubble} accessibilityLiveRegion="polite">
          <Text style={styles.bubbleTitle}>
            {status.kind === 'checking' ? 'Conferindo o QR code...' : 'Aponte para o QR code do item'}
          </Text>
          <Text style={styles.bubbleText}>
            {status.kind === 'error'
              ? status.message
              : 'Avaliando pelo QR code, sua avaliação ganha o selo de item verificado e as recompensas saem mais rápido.'}
          </Text>
        </View>
        {status.kind === 'error' ? (
          <Button label="Ler outro QR code" tone="onBrand" onPress={scanAgain} fullWidth />
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.mediaBackdrop },
  windowLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  window: {
    width: size.camera.scanWindow,
    height: size.camera.scanWindow,
  },
  corner: {
    position: 'absolute',
    width: size.camera.scanCorner,
    height: size.camera.scanCorner,
    borderColor: colors.surface,
  },
  topLeft: {
    top: 0,
    left: 0,
    borderTopWidth: size.camera.scanCornerBorder,
    borderLeftWidth: size.camera.scanCornerBorder,
    borderTopLeftRadius: radius.card,
  },
  topRight: {
    top: 0,
    right: 0,
    borderTopWidth: size.camera.scanCornerBorder,
    borderRightWidth: size.camera.scanCornerBorder,
    borderTopRightRadius: radius.card,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: size.camera.scanCornerBorder,
    borderLeftWidth: size.camera.scanCornerBorder,
    borderBottomLeftRadius: radius.card,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: size.camera.scanCornerBorder,
    borderRightWidth: size.camera.scanCornerBorder,
    borderBottomRightRadius: radius.card,
  },
  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingHorizontal: space.lg,
    flexDirection: 'row',
  },
  close: {
    padding: space.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.mediaControl,
  },
  bottom: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: space.lg,
    gap: space.md,
  },
  bubble: {
    paddingHorizontal: space.md,
    paddingVertical: space.md,
    borderRadius: radius.control,
    backgroundColor: colors.mediaControl,
    gap: space.xs,
  },
  bubbleTitle: {
    fontFamily: type.subtitle.family,
    fontSize: type.subtitle.size,
    lineHeight: type.subtitle.lineHeight,
    color: colors.surface,
  },
  bubbleText: {
    fontFamily: type.body.family,
    fontSize: type.body.size,
    lineHeight: type.body.lineHeight,
    color: colors.surface,
  },
  permission: {
    paddingHorizontal: space.lg,
    gap: space.md,
    backgroundColor: colors.primary,
  },
  permissionTitle: {
    fontFamily: type.title.family,
    fontSize: type.title.size,
    lineHeight: type.title.lineHeight,
    color: colors.surface,
  },
  permissionBody: {
    fontFamily: type.body.family,
    fontSize: type.body.size,
    lineHeight: type.body.lineHeight,
    color: colors.surface,
    marginBottom: space.md,
  },
});
