import { apiRequest } from './client';
import { appendUpload } from './upload';

export type CameraHint = 'move_left' | 'move_right' | 'move_up' | 'move_down' | 'closer' | 'farther';

export type FrameBox = [number, number, number, number];

export type FrameAnalysis = {
  found: boolean;
  centered: boolean;
  hint: CameraHint | null;
  box: FrameBox | null;
  label: string | null;
};

export type TrackedObject = { label: string; box: FrameBox };

const FRAME_NAME = 'frame.jpg';
const BOX_DECIMALS = 4;

function boxParam(box: FrameBox): string {
  return box.map((value) => Math.min(1, Math.max(0, value)).toFixed(BOX_DECIMALS)).join(',');
}

export async function apiAnalyzeFrame(uri: string, tracked: TrackedObject | null): Promise<FrameAnalysis> {
  const form = new FormData();
  await appendUpload(form, 'frame', { uri, name: FRAME_NAME, type: 'image/jpeg' });
  if (tracked) {
    form.append('trackLabel', tracked.label);
    form.append('trackBox', boxParam(tracked.box));
  }

  return apiRequest<FrameAnalysis>('guided-camera/frames', { method: 'POST', body: form, auth: true });
}
