export const FRAME_COUNT = 181;
export const FRAME_WIDTH = 1440;
export const FRAME_HEIGHT = 810;

export function frameUrl(oneBasedIndex: number): string {
  const clamped = Math.max(1, Math.min(FRAME_COUNT, Math.round(oneBasedIndex)));
  return `/assets/frames/frame_${String(clamped).padStart(4, '0')}.webp`;
}

export const FRAME_LANDMARKS = {
  heroStart: 0.0,
  problemRest: 0.08,
  hiwStart: 0.1,
  hiwEnd: 0.98,
  engMics: 0.21, // ~frame 38: front + side INMP441 MEMS PCBs
  engMcu: 0.33, // ~frame 60: right-side 4-screw TinyML enclosure + braided cable
  engBand: 0.65, // ~frame 118: macro Haptic Wristband
  missionRest: 1.0, // frame 181: elevated 38° pair overview
} as const;
