import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { useEventListener } from 'expo';
import { useVideoPlayer, VideoView } from 'expo-video';
import { Play } from 'lucide-react-native';
import { colors, icon, radius, size } from '../../theme';
import { VideoProgress } from './VideoProgress';

const PROGRESS_INTERVAL_SECONDS = 0.1;

type Props = {
  uri: string;
  width: number;
  height: number;
  active: boolean;
  muted: boolean;
  onDoubleTap: () => void;
};

export function VideoSlide({ uri, width, height, active, muted, onDoubleTap }: Props) {
  const [paused, setPaused] = useState(false);
  const [time, setTime] = useState({ current: 0, duration: 0 });
  const seeking = useRef(false);
  const player = useVideoPlayer(uri, (p) => {
    p.loop = true;
    p.timeUpdateEventInterval = PROGRESS_INTERVAL_SECONDS;
  });

  useEventListener(player, 'timeUpdate', ({ currentTime }) => {
    if (!seeking.current) setTime({ current: currentTime, duration: player.duration });
  });

  const seekTo = (seconds: number) => {
    player.currentTime = seconds;
    setTime((t) => ({ ...t, current: seconds }));
  };

  const startSeek = () => {
    seeking.current = true;
    player.pause();
  };

  const endSeek = (seconds: number) => {
    seekTo(seconds);
    seeking.current = false;
    if (active && !paused) player.play();
  };

  useEffect(() => {
    if (active && !paused) player.play();
    else player.pause();
  }, [active, paused, player]);

  useEffect(() => {
    if (!active) setPaused(false);
  }, [active]);

  useEffect(() => {
    player.muted = muted;
  }, [muted, player]);

  const togglePaused = () => setPaused((p) => !p);

  const doubleTap = Gesture.Tap().numberOfTaps(2).runOnJS(true).onEnd(onDoubleTap);
  const singleTap = Gesture.Tap().runOnJS(true).onEnd(togglePaused);

  return (
    <View style={{ width, height }}>
      <GestureDetector gesture={Gesture.Exclusive(doubleTap, singleTap)}>
        <View
          style={styles.video}
          accessible
          accessibilityRole="button"
          accessibilityLabel={paused ? 'Continuar vídeo' : 'Pausar vídeo'}
          onAccessibilityTap={togglePaused}
        >
          <VideoView player={player} style={styles.video} contentFit="contain" nativeControls={false} />
          {paused ? (
            <View style={styles.pausedLayer} pointerEvents="none">
              <View style={styles.playCircle}>
                <Play size={icon.size.lg} color={colors.surface} fill={colors.surface} />
              </View>
            </View>
          ) : null}
        </View>
      </GestureDetector>
      <VideoProgress
        current={time.current}
        duration={time.duration}
        onSeekStart={startSeek}
        onSeek={seekTo}
        onSeekEnd={endSeek}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  video: { flex: 1 },
  pausedLayer: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playCircle: {
    width: size.playButton,
    height: size.playButton,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.mediaControl,
  },
});
