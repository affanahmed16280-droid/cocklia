export type HardwarePart = 'mics' | 'mcu' | 'band' | null;
export type AlertDirection = 'right' | 'back' | 'left' | 'front';

export interface ScrollState {
  progress: number;
  section: number;
  hiwProgress: number;
  engProgress: number;
  pointer: { x: number; y: number };
  hoveredPart: HardwarePart;
  alertDirection: AlertDirection;
  inspectMode: boolean;
  inspectExploded: boolean;
  reducedMotion: boolean;
}

export interface UIState {
  section: number;
  hiwStep: number;
  alertDirection: AlertDirection;
  inspectMode: boolean;
  inspectExploded: boolean;
  hoveredPart: HardwarePart;
  loadingProgress: number;
  isLoaded: boolean;
  scrollProgress: number;
}

/**
 * Mutable singleton store read inside R3F useFrame() at 60+ FPS
 * without triggering React tree re-renders during scroll.
 */
export const scrollState: ScrollState = {
  progress: 0,
  section: 0,
  hiwProgress: 0,
  engProgress: 0,
  pointer: { x: 0, y: 0 },
  hoveredPart: null,
  alertDirection: 'right',
  inspectMode: false,
  inspectExploded: false,
  reducedMotion: false,
};

const uiState: UIState = {
  section: 0,
  hiwStep: 0,
  alertDirection: 'right',
  inspectMode: false,
  inspectExploded: false,
  hoveredPart: null,
  loadingProgress: 0,
  isLoaded: false,
  scrollProgress: 0,
};

type Listener = (state: UIState) => void;
const listeners = new Set<Listener>();

export function getUIState(): UIState {
  return uiState;
}

export function subscribeUI(listener: Listener): () => void {
  listeners.add(listener);
  listener(uiState);
  return () => {
    listeners.delete(listener);
  };
}

function emitUI() {
  for (const listener of listeners) {
    listener({ ...uiState });
  }
}

export function setUISection(section: number) {
  scrollState.section = section;
  if (uiState.section !== section) {
    uiState.section = section;
    emitUI();
  }
}

export function setUIHiwStep(step: number) {
  if (uiState.hiwStep !== step) {
    uiState.hiwStep = step;
    emitUI();
  }
}

export function setAlertDirection(dir: AlertDirection) {
  scrollState.alertDirection = dir;
  if (uiState.alertDirection !== dir) {
    uiState.alertDirection = dir;
    emitUI();
  }
}

export function setInspectMode(active: boolean) {
  scrollState.inspectMode = active;
  let changed = uiState.inspectMode !== active;
  uiState.inspectMode = active;
  if (!active && (scrollState.inspectExploded || uiState.inspectExploded)) {
    scrollState.inspectExploded = false;
    uiState.inspectExploded = false;
    changed = true;
  }
  if (changed) {
    emitUI();
  }
}

export function setInspectExploded(exploded: boolean) {
  scrollState.inspectExploded = exploded;
  if (uiState.inspectExploded !== exploded) {
    uiState.inspectExploded = exploded;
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
