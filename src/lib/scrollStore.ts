export type HardwarePart = 'mics' | 'mcu' | 'band' | null;
export type PerfTier = 'high' | 'medium' | 'low';

export type SectionProgressTuple = [
  number,
  number,
  number,
  number,
  number,
  number,
  number,
];

export interface ScrollState {
  progress: number;
  section: number;
  sectionProgress: SectionProgressTuple;
  hiwProgress: number;
  engProgress: number;
  pointer: { x: number; y: number };
  hoveredPart: HardwarePart;
  lockedPart: HardwarePart;
  inspectMode: boolean;
  reducedMotion: boolean;
}

export interface UIState {
  section: number;
  hiwStep: number;
  inspectMode: boolean;
  hoveredPart: HardwarePart;
  lockedPart: HardwarePart;
  reducedMotion: boolean;
  loadingProgress: number;
  loadingStage: string;
  isLoaded: boolean;
  perfTier: PerfTier;
  webglFallback: boolean;
  scrollProgress: number;
}

/**
 * Mutable singleton ref-like store read inside R3F useFrame() at 60+ FPS
 * without causing React tree re-renders during scroll.
 */
export const scrollState: ScrollState = {
  progress: 0,
  section: 0,
  sectionProgress: [0, 0, 0, 0, 0, 0, 0],
  hiwProgress: 0,
  engProgress: 0,
  pointer: { x: 0, y: 0 },
  hoveredPart: null,
  lockedPart: null,
  inspectMode: false,
  reducedMotion: false,
};

const uiState: UIState = {
  section: 0,
  hiwStep: 0,
  inspectMode: false,
  hoveredPart: null,
  lockedPart: null,
  reducedMotion: false,
  loadingProgress: 0,
  loadingStage: 'Initializing Studio Scene',
  isLoaded: false,
  perfTier: 'high',
  webglFallback: false,
  scrollProgress: 0,
};

type Listener = (state: UIState) => void;
const listeners = new Set<Listener>();

export function getUIState(): UIState {
  return { ...uiState };
}

export function subscribeUI(listener: Listener): () => void {
  listeners.add(listener);
  listener({ ...uiState });
  return () => {
    listeners.delete(listener);
  };
}

function emitUI() {
  const snapshot = { ...uiState };
  for (const listener of listeners) {
    listener(snapshot);
  }
}

export function setUISection(section: number) {
  const clamped = Math.max(0, Math.min(6, Math.round(section)));
  scrollState.section = clamped;
  if (uiState.section !== clamped) {
    uiState.section = clamped;
    uiState.scrollProgress = scrollState.progress;
    emitUI();
  }
}

export function setSectionProgress(index: number, progress: number) {
  if (index < 0 || index >= scrollState.sectionProgress.length) return;
  const clamped = Math.max(0, Math.min(1, progress));
  scrollState.sectionProgress[index] = clamped;
  if (index === 2) {
    scrollState.hiwProgress = clamped;
  } else if (index === 4) {
    scrollState.engProgress = clamped;
  }
}

export function setUIHiwStep(step: number) {
  const clamped = Math.max(0, Math.min(3, Math.round(step)));
  if (uiState.hiwStep !== clamped) {
    uiState.hiwStep = clamped;
    emitUI();
  }
}

export function setInspectMode(active: boolean) {
  scrollState.inspectMode = active;
  if (uiState.inspectMode !== active) {
    uiState.inspectMode = active;
    emitUI();
  }
}

export function setHoveredPart(part: HardwarePart) {
  scrollState.hoveredPart = part;
  if (uiState.hoveredPart !== part) {
    uiState.hoveredPart = part;
    emitUI();
  }
}

export function setLockedPart(part: HardwarePart) {
  scrollState.lockedPart = part;
  if (uiState.lockedPart !== part) {
    uiState.lockedPart = part;
    emitUI();
  }
}

export function toggleLockedPart(part: Exclude<HardwarePart, null>) {
  setLockedPart(scrollState.lockedPart === part ? null : part);
}

export function getActiveMacroPart(): HardwarePart {
  return scrollState.lockedPart ?? scrollState.hoveredPart;
}

export function setReducedMotionState(reduced: boolean) {
  scrollState.reducedMotion = reduced;
  if (uiState.reducedMotion !== reduced) {
    uiState.reducedMotion = reduced;
    emitUI();
  }
}

export function setLoadingStage(stage: string) {
  if (uiState.loadingStage !== stage) {
    uiState.loadingStage = stage;
    emitUI();
  }
}

export function setLoadingProgress(pct: number) {
  const clamped = Math.max(0, Math.min(100, Math.round(pct)));
  if (uiState.loadingProgress !== clamped) {
    uiState.loadingProgress = clamped;
    emitUI();
  }
}

export function setLoaded(loaded: boolean) {
  if (uiState.isLoaded !== loaded) {
    uiState.isLoaded = loaded;
    if (loaded) uiState.loadingProgress = 100;
    emitUI();
  }
}

export function setPerfTier(tier: PerfTier) {
  if (uiState.perfTier !== tier) {
    uiState.perfTier = tier;
    emitUI();
  }
}

export function setWebGLFallback(fallback: boolean) {
  if (uiState.webglFallback !== fallback) {
    uiState.webglFallback = fallback;
    if (fallback && scrollState.inspectMode) {
      scrollState.inspectMode = false;
      uiState.inspectMode = false;
    }
    emitUI();
  }
}
