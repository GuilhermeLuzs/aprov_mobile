// Precisa vir antes do three: o Hermes não tem FinalizationRegistry.
import './hermesPolyfills';
import { Component, Suspense, useEffect, useMemo, useRef, type ReactNode, type RefObject } from 'react';
import { LogBox, PanResponder, Platform, StyleSheet, View } from 'react-native';
import { Canvas, useFrame, useLoader } from '@react-three/fiber/native';
import { AnimationMixer, Box3, Vector3, type Group } from 'three';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { GUIDE_MODELS, type GuidePose } from './guideConfig';

type Props = {
  pose: GuidePose;
  size: number;
  /** O que aparece se os modelos estiverem desligados ou falharem ao carregar. */
  fallback: ReactNode;
};

/** Giro feito com o dedo, lido a cada quadro pela cena 3D. */
type Spin = { angle: number; start: number; velocity: number; dragging: boolean };

// Tamanho que o modelo ocupa na cena depois de normalizado.
const FIT_SIZE = 1.8;
// "Pulinho" ao trocar de modelo: começa menor e cresce até o tamanho final.
const POP_FROM = 0.6;
const POP_SPEED = 10;
// Balanço leve para o modelo não parecer congelado.
const SWAY_SPEED = 0.8;
const SWAY_ANGLE = 0.25;
// Giro com o dedo: quanto gira por pixel arrastado, e o embalo depois de soltar.
const DRAG_RADIANS_PER_PX = 0.012;
const SPIN_FRICTION = 4;
const SPIN_SMOOTHING = 12;

export const guideModelsEnabled = GUIDE_MODELS !== null && Platform.OS !== 'web';

// Avisos inofensivos das bibliotecas 3D: o r3f ainda usa o THREE.Clock, e o
// expo-gl não tem a extensão que o three usa para liberar a cena. Sem isso, o
// balão amarelo do modo de desenvolvimento cobre o botão de tirar foto.
LogBox.ignoreLogs(['THREE.Clock: This module has been deprecated', 'WEBGL_lose_context extension not supported']);

function PoseModel({ gltf, active }: { gltf: GLTF; active: boolean }) {
  const scene = gltf.scene;
  const mixer = useMemo(() => new AnimationMixer(scene), [scene]);

  // Centraliza e escala o modelo, seja qual for a unidade usada no Blender.
  const fit = useMemo(() => {
    const box = new Box3().setFromObject(scene);
    const extent = box.getSize(new Vector3());
    const center = box.getCenter(new Vector3());
    const scale = FIT_SIZE / (Math.max(extent.x, extent.y, extent.z) || 1);
    return { scale, position: center.multiplyScalar(-scale) };
  }, [scene]);

  // Se o .glb tiver animação, ela recomeça sempre que o modelo volta a aparecer.
  useEffect(() => {
    const clip = gltf.animations[0];
    if (!clip || !active) return;
    const action = mixer.clipAction(clip);
    action.reset().play();
    return () => void action.stop();
  }, [gltf, mixer, active]);

  useEffect(() => () => void mixer.stopAllAction(), [mixer]);

  useFrame((_, delta) => {
    if (active) mixer.update(delta);
  });

  return (
    <group visible={active} scale={fit.scale} position={fit.position}>
      <primitive object={scene} />
    </group>
  );
}

function Models({
  models,
  pose,
  spin,
}: {
  models: Record<GuidePose, number>;
  pose: GuidePose;
  spin: RefObject<Spin>;
}) {
  // O r3f nativo resolve o require() do .glb via expo-asset. Carrega os dois
  // de uma vez para a troca de modelo não piscar.
  const [centered, offCenter] = useLoader(GLTFLoader, [
    models.centered,
    models.offCenter,
  ] as unknown as string[]);
  const holder = useRef<Group>(null);
  const pop = useRef(1);

  useEffect(() => {
    pop.current = POP_FROM;
  }, [pose]);

  useFrame((state, delta) => {
    const group = holder.current;
    if (!group) return;

    pop.current += (1 - pop.current) * Math.min(1, delta * POP_SPEED);
    group.scale.setScalar(pop.current);

    // Depois de soltar o dedo, o giro continua e vai perdendo força.
    const current = spin.current;
    if (!current.dragging && current.velocity !== 0) {
      current.angle += current.velocity * delta;
      current.velocity *= Math.max(0, 1 - SPIN_FRICTION * delta);
      if (Math.abs(current.velocity) < 0.01) current.velocity = 0;
    }

    // O balanço some enquanto o dedo segura o boneco, e a suavização evita
    // um tranco quando ele some ou volta.
    const sway = current.dragging ? 0 : Math.sin(state.clock.elapsedTime * SWAY_SPEED) * SWAY_ANGLE;
    const target = current.angle + sway;
    group.rotation.y += (target - group.rotation.y) * Math.min(1, delta * SPIN_SMOOTHING);
  });

  return (
    <group ref={holder}>
      <PoseModel gltf={centered} active={pose === 'centered'} />
      <PoseModel gltf={offCenter} active={pose === 'offCenter'} />
    </group>
  );
}

/** Se o .glb falhar ao carregar, mostra o fallback em vez de quebrar a câmera. */
class ModelBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    if (__DEV__) console.warn('[guia 3D] modelo não carregou:', error);
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function useSpin() {
  const spin = useRef<Spin>({ angle: 0, start: 0, velocity: 0, dragging: false });

  // Os handlers de captura tomam o toque antes do Canvas, que também
  // tem o seu próprio responder.
  const handlers = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponderCapture: () => true,
        onMoveShouldSetPanResponderCapture: () => true,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: () => {
          spin.current.start = spin.current.angle;
          spin.current.velocity = 0;
          spin.current.dragging = true;
        },
        onPanResponderMove: (_, gesture) => {
          spin.current.angle = spin.current.start + gesture.dx * DRAG_RADIANS_PER_PX;
        },
        onPanResponderRelease: (_, gesture) => {
          // vx vem em pixels por milissegundo.
          spin.current.velocity = gesture.vx * 1000 * DRAG_RADIANS_PER_PX;
          spin.current.dragging = false;
        },
        onPanResponderTerminate: () => {
          spin.current.dragging = false;
        },
      }).panHandlers,
    [],
  );

  return { spin, handlers };
}

export function GuideModel({ pose, size, fallback }: Props) {
  const { spin, handlers } = useSpin();

  if (!guideModelsEnabled || GUIDE_MODELS === null) return <>{fallback}</>;

  return (
    <ModelBoundary fallback={fallback}>
      <View
        style={{ width: size, height: size }}
        accessibilityLabel="Maurício em 3D. Arraste para girar."
        {...handlers}
      >
        <Canvas
          style={styles.canvas}
          camera={{ position: [0, 0.2, 4], fov: 35 }}
          onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
        >
          <ambientLight intensity={1.1} />
          <directionalLight position={[2, 3, 4]} intensity={1.6} />
          <Suspense fallback={null}>
            <Models models={GUIDE_MODELS} pose={pose} spin={spin} />
          </Suspense>
        </Canvas>
      </View>
    </ModelBoundary>
  );
}

const styles = StyleSheet.create({
  canvas: { flex: 1, backgroundColor: 'transparent' },
});
