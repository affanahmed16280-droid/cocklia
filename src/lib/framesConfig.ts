export const FRAME_COUNT = 181;
export const FRAME_WIDTH = 1440;
export const FRAME_HEIGHT = 810;

export function frameUrl(oneBasedIndex: number): string {
  const clamped = Math.max(1, Math.min(FRAME_COUNT, Math.round(oneBasedIndex)));
  return `/assets/frames/frame_${String(clamped).padStart(4, '0')}.webp`;
}

export const FRAME_LANDMARKS = {
  heroStart: 0.0, // frame 1: 3/4 establishing pair
  heroEnd: 0.33, // frame 60: tight macro INMP441 + TinyML pod
  hiwStart: 0.0, // frame 1: full journey across all 181 frames
  hiwEnd: 1.0, // frame 181: elevated 38° overview
  engScrollStart: 0.14, // frame 26: front + side MEMS push-in
  engScrollEnd: 0.66, // frame 120: macro Haptic Wristband
  engMics: 0.16, // frame 30: front & side INMP441 MEMS PCBs
  engMcu: 0.33, // frame 60: right-side 4-screw TinyML enclosure + braided cable
  engBand: 0.65, // frame 118: macro Haptic Wristband
  missionStart: 0.82, // frame 149: pulling back into pair overview
  missionEnd: 1.0, // frame 181: poised elevated 38° pair overview
} as const;
