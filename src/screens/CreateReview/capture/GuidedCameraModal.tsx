import { useCallback, useRef, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { CameraView, useCameraPermissions } from 'expo-camera';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Box,
  X,
  ZoomIn,
  ZoomOut,
  type LucideIcon,
} from 'lucide-react-native';
import { Button, MauricioMascot } from '../../../components';
import { colors, icon, radius, size, space, type } from '../../../theme';
import type { CameraHint } from '../../../api';
import { useCenteringGuide, type GuideReading } from './useCenteringGuide';
import { GuideModel, guideModelsEnabled } from './GuideModel';
import { useGuide3d } from './useGuide3d';

export type CapturedPhoto = { uri: string; width: number; height: number };

type Props = {
  visible: boolean;
  onClose: () => void;
  onCapture: (photo: CapturedPhoto) => void;
};

const PHOTO_QUALITY = 0.8;
const MAX_PICTURE_SIDE = 1920;
const GUIDE_WIDTH_RATIO = 0.72;
const GUIDE_HEIGHT_RATIO = 0.42;

const HINT_TEXT: Record<CameraHint, string> = {
  move_left: 'Mova a câmera para a esquerda',
  move_right: 'Mova a câmera para a direita',
  move_up: 'Mova a câmera para cima',
  move_down: 'Mova a câmera para baixo',
  closer: 'Aproxime a câmera do produto',
  farther: 'Afaste um pouco a câmera',
};

const HINT_ICON: Record<CameraHint, LucideIcon> = {
  move_left: ArrowLeft,
  move_right: ArrowRight,
  move_up: ArrowUp,
  move_down: ArrowDown,
  closer: ZoomIn,
  farther: ZoomOut,
};

function guideMessage({ status, hint }: GuideReading): string {
  switch (status) {
    case 'connecting':
      return 'Procurando o produto...';
    case 'offline':
      return 'Guia indisponível agora. Você ainda pode tirar a foto.';
    case 'not_found':
      return 'Aponte a câmera para o produto';
    case 'lost':
      return 'Volte a câmera para o produto';
    case 'centered':
      return 'Perfeito! Pode tirar a foto.';
    case 'off_center':
      return hint ? HINT_TEXT[hint] : 'Centralize o produto na moldura';
  }
}

function guideColor(status: GuideReading['status']): string {
  if (status === 'centered') return colors.agree;
  if (status === 'off_center' || status === 'not_found' || status === 'lost') return colors.primaryBright;
  return colors.surface;
}

function largestPictureSize(sizes: string[]): string | undefined {
  let best: { size: string; side: number } | undefined;
  for (const candidate of sizes) {
    const match = /^(\d+)x(\d+)$/.exec(candidate);
    if (!match) continue;
    const side = Math.max(Number(match[1]), Number(match[2]));
    if (side <= MAX_PICTURE_SIDE && (!best || side > best.side)) best = { size: candidate, side };
  }
  return best?.size;
}

export function GuidedCameraModal({ visible, onClose, onCapture }: Props) {
  return (
    <Modal visible={visible} animationType="slide" statusBarTranslucent onRequestClose={onClose}>
      {/* O Modal é outra janela no Android: sem um provider próprio, as
          medidas da área segura chegam zeradas e os botões ficam embaixo da
          barra de status. */}
      <SafeAreaProvider>
        {visible ? <GuidedCamera onClose={onClose} onCapture={onCapture} /> : null}
      </SafeAreaProvider>
    </Modal>
  );
}

function GuidedCamera({ onClose, onCapture }: Omit<Props, 'visible'>) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);
  const [ready, setReady] = useState(false);
  const [capturing, setCapturing] = useState(false);
  const [pictureSize, setPictureSize] = useState<string>();

  const { reading, withCamera } = useCenteringGuide(cameraRef, ready && !capturing);
  const centered = reading.status === 'centered';
  const tint = guideColor(reading.status);
  const HintIcon = reading.hint ? HINT_ICON[reading.hint] : null;
  const [model3dOn, toggle3d] = useGuide3d();
  const show3d = guideModelsEnabled && model3dOn;
  const mascot2d = <MauricioMascot size={size.camera.mascot} mood={centered ? 'starry' : 'confused'} />;

  const onCameraReady = useCallback(async () => {
    const sizes = await cameraRef.current?.getAvailablePictureSizesAsync().catch(() => []);
    const chosen = largestPictureSize(sizes ?? []);
    if (chosen) setPictureSize(chosen);
    setReady(true);
  }, []);

  const takePhoto = useCallback(async () => {
    if (capturing) return;
    setCapturing(true);
    try {
      const photo = await withCamera((camera) =>
        camera.takePictureAsync({ quality: PHOTO_QUALITY, shutterSound: true }),
      );
      onCapture({ uri: photo.uri, width: photo.width, height: photo.height });
      onClose();
    } catch {
      setCapturing(false);
    }
  }, [capturing, onCapture, onClose, withCamera]);

  if (!permission) return <View style={styles.root} />;

  if (!permission.granted) {
    return (
      <View style={[styles.root, styles.permission, { paddingTop: insets.top + space.xl }]}>
        <Text style={styles.permissionTitle}>A APROV precisa da sua câmera</Text>
        <Text style={styles.permissionBody}>
          É com ela que você fotografa o produto. O Maurício ajuda a deixar tudo centralizado.
        </Text>
        <Button label="Permitir câmera" tone="onBrand" onPress={requestPermission} fullWidth />
        <Button label="Agora não" variant="text" tone="onBrand" onPress={onClose} fullWidth />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <CameraView
        ref={cameraRef}
        style={StyleSheet.absoluteFill}
        facing="back"
        animateShutter={false}
        pictureSize={pictureSize}
        onCameraReady={onCameraReady}
      />

      <View style={styles.guideLayer} pointerEvents="none">
        <View
          style={[
            styles.guide,
            { width: width * GUIDE_WIDTH_RATIO, height: height * GUIDE_HEIGHT_RATIO, borderColor: tint },
          ]}
          accessible
          accessibilityLabel={centered ? 'Produto centralizado' : 'Produto fora do centro'}
        />
        {HintIcon ? (
          <View style={[styles.hintBadge, { backgroundColor: tint }]}>
            <HintIcon size={icon.size.lg} color={colors.surface} strokeWidth={icon.strokeWidth} />
          </View>
        ) : null}
      </View>

      <View style={[styles.topBar, { paddingTop: insets.top + space.sm }]}>
        <Pressable
          onPress={onClose}
          style={styles.close}
          hitSlop={space.sm}
          accessibilityRole="button"
          accessibilityLabel="Fechar câmera"
        >
          <X size={icon.size.lg} color={colors.surface} strokeWidth={icon.strokeWidth} />
        </Pressable>

        {guideModelsEnabled ? (
          <Pressable
            onPress={toggle3d}
            style={[styles.toggle3d, model3dOn && styles.toggle3dOn]}
            hitSlop={space.sm}
            accessibilityRole="switch"
            accessibilityState={{ checked: model3dOn }}
            accessibilityLabel="Guia em 3D"
          >
            <Box size={icon.size.md} color={colors.surface} strokeWidth={icon.strokeWidth} />
            <Text style={styles.toggle3dLabel}>{model3dOn ? '3D ligado' : '3D desligado'}</Text>
          </Pressable>
        ) : null}
      </View>

      <View style={[styles.bottom, { paddingBottom: insets.bottom + space.lg }]}>
        <View style={styles.guideRow}>
          {show3d ? (
            <GuideModel
              pose={centered ? 'centered' : 'offCenter'}
              size={size.camera.guideModel}
              fallback={mascot2d}
            />
          ) : (
            mascot2d
          )}
          <View style={styles.bubble} accessibilityLiveRegion="polite">
            <Text style={styles.bubbleText}>{guideMessage(reading)}</Text>
          </View>
        </View>

        <Pressable
          onPress={takePhoto}
          disabled={!ready || capturing}
          accessibilityRole="button"
          accessibilityLabel="Tirar foto"
          style={({ pressed }) => [
            styles.shutter,
            { borderColor: centered ? colors.agree : colors.surface },
            (pressed || capturing) && styles.shutterPressed,
          ]}
        >
          <View style={[styles.shutterInner, centered && { backgroundColor: colors.agree }]} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.mediaBackdrop },
  guideLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  guide: {
    borderWidth: size.camera.guideBorder,
    borderRadius: radius.card,
    borderStyle: 'dashed',
  },
  hintBadge: {
    position: 'absolute',
    padding: space.sm,
    borderRadius: radius.pill,
  },
  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingHorizontal: space.lg,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  close: {
    padding: space.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.mediaControl,
  },
  toggle3d: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    paddingVertical: space.sm,
    paddingHorizontal: space.md,
    borderRadius: radius.pill,
    backgroundColor: colors.mediaControl,
  },
  toggle3dOn: {
    backgroundColor: colors.primary,
  },
  toggle3dLabel: {
    fontFamily: type.bodyBold.family,
    fontSize: type.bodyBold.size,
    lineHeight: type.bodyBold.lineHeight,
    color: colors.surface,
  },
  bottom: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: space.lg,
    alignItems: 'center',
    gap: space.lg,
  },
  guideRow: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
  bubble: {
    flex: 1,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    borderRadius: radius.control,
    backgroundColor: colors.mediaControl,
  },
  bubbleText: {
    fontFamily: type.bodyBold.family,
    fontSize: type.bodyBold.size,
    lineHeight: type.bodyBold.lineHeight,
    color: colors.surface,
  },
  shutter: {
    width: size.camera.shutter,
    height: size.camera.shutter,
    borderRadius: radius.pill,
    borderWidth: size.camera.shutterBorder,
    padding: space.xs,
  },
  shutterPressed: { opacity: 0.6 },
  shutterInner: {
    flex: 1,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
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
