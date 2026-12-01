export type HardwarePart = 'mics' | 'mcu' | 'band' | null;
export type AlertDirection = 'right' | 'back' | 'left' | 'front';

export interface ScrollState {
  progress: number;
  section: number;
  heroProgress: number;
  hiwProgress: number;
  engProgress: number;
  missionProgress: number;
  hoveredPart: HardwarePart;
  selectedPart: HardwarePart;
  alertDirection: AlertDirection;
  reducedMotion: boolean;
}

export interface UIState {
  section: number;
  hiwStep: number;
  engPart: HardwarePart;
  alertDirection: AlertDirection;
  hoveredPart: HardwarePart;
  selectedPart: HardwarePart;
  loadingProgress: number;
  isLoaded: boolean;
  scrollProgress: number;
}

/**
 * Mutable singleton store read inside the canvas animation tick at 60+ FPS
 * without triggering React tree re-renders during scroll.
 */
export const scrollState: ScrollState = {
  progress: 0,
  section: 0,
  heroProgress: 0,
  hiwProgress: 0,
  engProgress: 0,
  missionProgress: 0,
  hoveredPart: null,
  selectedPart: null,
  alertDirection: 'right',
  reducedMotion: false,
};

const uiState: UIState = {
  section: 0,
  hiwStep: 0,
  engPart: 'mics',
  alertDirection: 'right',
  hoveredPart: null,
  selectedPart: null,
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

export function setUIEngPart(part: HardwarePart) {
  if (uiState.engPart !== part) {
    uiState.engPart = part;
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

export function setHoveredPart(part: HardwarePart) {
  scrollState.hoveredPart = part;
  if (uiState.hoveredPart !== part) {
    uiState.hoveredPart = part;
    emitUI();
  }
}

export function setSelectedPart(part: HardwarePart) {
  scrollState.selectedPart = part;
  if (uiState.selectedPart !== part) {
    uiState.selectedPart = part;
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
