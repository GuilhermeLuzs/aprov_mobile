import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import type { CameraView } from 'expo-camera';
import { File } from 'expo-file-system';
import { apiAnalyzeFrame, type CameraHint, type FrameAnalysis, type TrackedObject } from '../../../api';

export type GuideStatus = 'connecting' | 'offline' | 'not_found' | 'lost' | 'off_center' | 'centered';

export type GuideReading = { status: GuideStatus; hint: CameraHint | null };

const FRAME_INTERVAL_MS = 700;
const FRAME_QUALITY = 0.3;
const STABLE_READINGS = 2;
const FAILURES_UNTIL_OFFLINE = 3;
const RETRY_OFFLINE_MS = 3000;
const LOST_FRAMES_UNTIL_RELEASE = 4;

const INITIAL: GuideReading = { status: 'connecting', hint: null };

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

function discardFrame(uri: string) {
  try {
    new File(uri).delete();
  } catch {
    return;
  }
}

function readingOf(result: FrameAnalysis): GuideReading {
  if (!result.found) return { status: 'not_found', hint: null };
  if (result.centered) return { status: 'centered', hint: null };
  return { status: 'off_center', hint: result.hint };
}

function sameReading(a: GuideReading, b: GuideReading): boolean {
  return a.status === b.status && a.hint === b.hint;
}

export function useCenteringGuide(cameraRef: RefObject<CameraView | null>, enabled: boolean) {
  const [reading, setReading] = useState<GuideReading>(INITIAL);
  const cameraQueue = useRef<Promise<unknown>>(Promise.resolve());

  const withCamera = useCallback(
    <T,>(task: (camera: CameraView) => Promise<T>): Promise<T> => {
      const run = cameraQueue.current.then(() => {
        const camera = cameraRef.current;
        if (!camera) throw new Error('Câmera indisponível');
        return task(camera);
      });
      cameraQueue.current = run.catch(() => undefined);
      return run;
    },
    [cameraRef],
  );

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    let candidate: GuideReading | null = null;
    let streak = 0;
    let failures = 0;
    let tracked: TrackedObject | null = null;
    let lostFrames = 0;

    const follow = (result: FrameAnalysis): GuideReading => {
      if (result.found && result.box) {
        lostFrames = 0;
        if (result.label && (!tracked || tracked.label === result.label)) {
          tracked = { label: result.label, box: result.box };
        }
        return readingOf(result);
      }
      if (!tracked) return readingOf(result);
      lostFrames += 1;
      if (lostFrames >= LOST_FRAMES_UNTIL_RELEASE) {
        tracked = null;
        lostFrames = 0;
        return { status: 'not_found', hint: null };
      }
      return { status: 'lost', hint: null };
    };

    const commit = (next: GuideReading) => {
      if (candidate && sameReading(candidate, next)) {
        streak += 1;
      } else {
        candidate = next;
        streak = 1;
      }
      if (streak >= STABLE_READINGS) {
        setReading((current) => (sameReading(current, next) ? current : next));
      }
    };

    const loop = async () => {
      while (!cancelled) {
        const startedAt = Date.now();
        try {
          const picture = await withCamera((camera) =>
            camera.takePictureAsync({ quality: FRAME_QUALITY, shutterSound: false, exif: false }),
          );
          if (cancelled) {
            discardFrame(picture.uri);
            break;
          }
          const result = await apiAnalyzeFrame(picture.uri, tracked).finally(() => discardFrame(picture.uri));
          failures = 0;
          commit(follow(result));
        } catch {
          failures += 1;
          if (failures >= FAILURES_UNTIL_OFFLINE && !cancelled) {
            candidate = null;
            streak = 0;
            setReading({ status: 'offline', hint: null });
            await wait(RETRY_OFFLINE_MS);
            continue;
          }
        }
        await wait(Math.max(0, FRAME_INTERVAL_MS - (Date.now() - startedAt)));
      }
    };

    setReading(INITIAL);
    void loop();
    return () => {
      cancelled = true;
    };
  }, [enabled, withCamera]);

  return { reading, withCamera };
}
