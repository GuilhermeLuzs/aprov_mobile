import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { colors, radius, size, space, type } from '../../theme';
import { formatClock } from '../../utils/format';

type Props = {
  current: number;
  duration: number;
  onSeekStart: () => void;
  onSeek: (seconds: number) => void;
  onSeekEnd: (seconds: number) => void;
};

const SEEK_STEP_RATIO = 0.1;

export function VideoProgress({ current, duration, onSeekStart, onSeek, onSeekEnd }: Props) {
  const [width, setWidth] = useState(0);
  const [scrubbing, setScrubbing] = useState(false);
  const ratio = duration > 0 ? Math.min(1, Math.max(0, current / duration)) : 0;

  const secondsAt = (x: number) => (width > 0 ? Math.min(1, Math.max(0, x / width)) * duration : 0);

  const pan = Gesture.Pan()
    .runOnJS(true)
    .onStart((e) => {
      setScrubbing(true);
      onSeekStart();
      onSeek(secondsAt(e.x));
    })
    .onUpdate((e) => onSeek(secondsAt(e.x)))
    .onEnd((e) => onSeekEnd(secondsAt(e.x)))
    .onFinalize(() => setScrubbing(false));
  const tap = Gesture.Tap()
    .runOnJS(true)
    .onEnd((e) => onSeekEnd(secondsAt(e.x)));

  const lineHeight = scrubbing ? size.videoProgress.active : size.videoProgress.line;
  const thumb = size.videoProgress.thumb;
  const thumbLeft = Math.min(Math.max(0, ratio * width - thumb / 2), Math.max(0, width - thumb));

  return (
    <View style={styles.wrap} pointerEvents="box-none" onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      {scrubbing ? (
        <Text style={styles.time}>
          {formatClock(current)} / {formatClock(duration)}
        </Text>
      ) : null}
      <GestureDetector gesture={Gesture.Exclusive(pan, tap)}>
        <View
          style={styles.hitArea}
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel="Progresso do vídeo"
          accessibilityValue={{ text: `${formatClock(current)} de ${formatClock(duration)}` }}
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
          onAccessibilityAction={(e) => {
            const step = duration * SEEK_STEP_RATIO * (e.nativeEvent.actionName === 'increment' ? 1 : -1);
            onSeekEnd(Math.min(duration, Math.max(0, current + step)));
          }}
        >
          <View style={[styles.track, { height: lineHeight }]}>
            <View style={[styles.fill, { width: `${ratio * 100}%` }]} />
          </View>
          {scrubbing ? (
            <View
              pointerEvents="none"
              style={[styles.thumb, { left: thumbLeft, bottom: (lineHeight - thumb) / 2 }]}
            />
          ) : null}
        </View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
  },
  time: {
    marginBottom: space.xs,
    paddingHorizontal: space.sm,
    borderRadius: radius.pill,
    overflow: 'hidden',
    backgroundColor: colors.mediaControl,
    fontFamily: type.numeric.family,
    fontSize: type.caption.size,
    lineHeight: type.caption.lineHeight,
    color: colors.surface,
  },
  hitArea: {
    alignSelf: 'stretch',
    height: size.videoProgress.hitArea,
    justifyContent: 'flex-end',
  },
  track: {
    backgroundColor: colors.mediaTrack,
    overflow: 'hidden',
  },
  thumb: {
    position: 'absolute',
    width: size.videoProgress.thumb,
    height: size.videoProgress.thumb,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
  },
  fill: {
    height: '100%',
    backgroundColor: colors.surface,
  },
});
