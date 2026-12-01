export type AlertDirection = 'right' | 'back' | 'left' | 'front';

export interface ScrollState {
  progress: number;
  section: number;
  reducedMotion: boolean;
}

export interface UIState {
  section: number;
  hiwStep: number;
  alertDirection: AlertDirection;
  loadingProgress: number;
  isLoaded: boolean;
  scrollProgress: number;
  motionPaused: boolean;
}

export const scrollState: ScrollState = {
  progress: 0,
  section: 0,
  reducedMotion: false,
};

const uiState: UIState = {
  section: 0,
  hiwStep: 0,
  alertDirection: 'right',
  loadingProgress: 40,
  isLoaded: false,
  scrollProgress: 0,
  motionPaused: false,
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
  if (uiState.alertDirection !== dir) {
    uiState.alertDirection = dir;
    emitUI();
  }
}

export function setMotionPaused(paused: boolean) {
  scrollState.reducedMotion = paused;
  if (uiState.motionPaused !== paused) {
    uiState.motionPaused = paused;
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
