export type SectionId =
  | 'hero'
  | 'problem'
  | 'how-it-works'
  | 'research'
  | 'engineering'
  | 'roadmap'
  | 'mission';

export interface SectionMeta {
  readonly id: SectionId;
  readonly href: `#${SectionId}`;
  readonly index: number;
  readonly num: string;
  readonly label: string;
  readonly showInTopNav: boolean;
  readonly cameraRole: string;
}

export const SECTIONS: readonly SectionMeta[] = [
  {
    id: 'hero',
    href: '#hero',
    index: 0,
    num: '01',
    label: 'Overview',
    showInTopNav: false,
    cameraRole: 'Hero Establishing Shot',
  },
  {
    id: 'problem',
    href: '#problem',
    index: 1,
    num: '02',
    label: 'The Problem',
    showInTopNav: true,
    cameraRole: 'Wide Architectural Context',
  },
  {
    id: 'how-it-works',
    href: '#how-it-works',
    index: 2,
    num: '03',
    label: 'How It Works',
    showInTopNav: true,
    cameraRole: '4-Beat Macro Narrative',
  },
  {
    id: 'research',
    href: '#research',
    index: 3,
    num: '04',
    label: 'Research',
    showInTopNav: true,
    cameraRole: 'Field Telemetry Framing',
  },
  {
    id: 'engineering',
    href: '#engineering',
    index: 4,
    num: '05',
    label: 'Engineering',
    showInTopNav: true,
    cameraRole: 'Exploded Anatomy & Macro Details',
  },
  {
    id: 'roadmap',
    href: '#roadmap',
    index: 5,
    num: '06',
    label: 'Roadmap',
    showInTopNav: true,
    cameraRole: 'Side Profile Showcase',
  },
  {
    id: 'mission',
    href: '#mission',
    index: 6,
    num: '07',
    label: 'Mission',
    showInTopNav: false,
    cameraRole: 'Final Poise & 3D Inspect',
  },
] as const;

export const SECTION_BY_ID: Record<SectionId, SectionMeta> = {
  hero: SECTIONS[0],
  problem: SECTIONS[1],
  'how-it-works': SECTIONS[2],
  research: SECTIONS[3],
  engineering: SECTIONS[4],
  roadmap: SECTIONS[5],
  mission: SECTIONS[6],
};

export function getSectionMeta(index: number): SectionMeta {
  return SECTIONS[index] ?? SECTIONS[0];
}
