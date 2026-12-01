export type AlertDirection = 'right' | 'back' | 'left' | 'front';

export interface ScrollState {
  progress: number;
  velocity: number;
  section: number;
  azimuth: number;
  reducedMotion: boolean;
}

export interface UIState {
  section: number;
  hiwStep: number;
  alertDirection: AlertDirection;
  azimuth: number;
  loadingProgress: number;
  isLoaded: boolean;
  scrollProgress: number;
  motionPaused: boolean;
}

const DIRECTION_AZIMUTH: Record<AlertDirection, number> = {
  front: 0,
  right: 90,
  back: 180,
  left: 270,
};

export function azimuthToDirection(deg: number): AlertDirection {
  const norm = ((Math.round(deg) % 360) + 360) % 360;
  if (norm < 45 || norm >= 315) return 'front';
  if (norm < 135) return 'right';
  if (norm < 225) return 'back';
  return 'left';
}

export const scrollState: ScrollState = {
  progress: 0,
  velocity: 0,
  section: 0,
  azimuth: 90,
  reducedMotion: false,
};

const uiState: UIState = {
  section: 0,
  hiwStep: 0,
  alertDirection: 'right',
  azimuth: 90,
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
  const az = DIRECTION_AZIMUTH[dir];
  scrollState.azimuth = az;
  if (uiState.alertDirection !== dir || uiState.azimuth !== az) {
    uiState.alertDirection = dir;
    uiState.azimuth = az;
    emitUI();
  }
}

export function setAlertAzimuth(deg: number) {
  const norm = ((Math.round(deg) % 360) + 360) % 360;
  const dir = azimuthToDirection(norm);
  scrollState.azimuth = norm;
  if (uiState.azimuth !== norm || uiState.alertDirection !== dir) {
    uiState.azimuth = norm;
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
