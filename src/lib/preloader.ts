import { PRELOAD_IMAGE_URLS } from '@/config/assets';
import {
  getUIState,
  setLoaded,
  setLoadingProgress,
  setLoadingStage,
} from '@/lib/scrollStore';

const IMAGES_WEIGHT = 35;
const FONTS_WEIGHT = 15;
const SCENE_WEIGHT = 50;

const FAILSAFE_TIMEOUT_MS = 2800;
const FONT_TIMEOUT_MS = 1200;

let imagePct = 0;
let fontPct = 0;
let scenePct = 0;
let assetsStarted = false;
let completed = false;
let failsafeId: number | null = null;
let mountCount = 0;

function recomputeAndEmit() {
  if (completed) return;
  const weighted =
    (imagePct / 100) * IMAGES_WEIGHT +
    (fontPct / 100) * FONTS_WEIGHT +
    (scenePct / 100) * SCENE_WEIGHT;

  const current = getUIState().loadingProgress;
  const next = Math.max(current, Math.min(99, Math.round(weighted)));
  setLoadingProgress(next);
}

function finalizePreload() {
  if (completed) return;
  completed = true;
  imagePct = 100;
  fontPct = 100;
  scenePct = 100;
  if (failsafeId !== null && typeof window !== 'undefined') {
    window.clearTimeout(failsafeId);
    failsafeId = null;
  }
  setLoadingStage('Ready');
  setLoadingProgress(100);
  setLoaded(true);
}

function preloadSingleImage(url: string): Promise<void> {
  return new Promise((resolve) => {
    const img = new Image();
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      resolve();
    };

    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().then(finish, finish);
      } else {
        finish();
      }
    };
    img.onerror = finish;
    img.src = url;

    if (img.complete) {
      if (typeof img.decode === 'function') {
        img.decode().then(finish, finish);
      } else {
        finish();
      }
    }
  });
}

function preloadImages() {
  const urls: readonly string[] = PRELOAD_IMAGE_URLS;
  const total = urls.length;
  if (total === 0) {
    imagePct = 100;
    recomputeAndEmit();
    return;
  }

  let loadedCount = 0;
  setLoadingStage('Preloading Hardware Stills');
  for (const url of urls) {
    preloadSingleImage(url).then(() => {
      loadedCount += 1;
      imagePct = Math.round((loadedCount / total) * 100);
      recomputeAndEmit();
    });
  }
}

function preloadFonts() {
  if (typeof document === 'undefined' || !('fonts' in document) || !document.fonts?.ready) {
    fontPct = 100;
    recomputeAndEmit();
    return;
  }

  let settled = false;
  const finish = () => {
    if (settled) return;
    settled = true;
    fontPct = 100;
    recomputeAndEmit();
  };

  const guard = window.setTimeout(finish, FONT_TIMEOUT_MS);
  document.fonts.ready.then(
    () => {
      window.clearTimeout(guard);
      finish();
    },
    () => {
      window.clearTimeout(guard);
      finish();
    }
  );
}

export function startAssetPreload(): () => void {
  if (typeof window === 'undefined') {
    return () => {};
  }

  mountCount += 1;

  if (!assetsStarted) {
    assetsStarted = true;
    preloadImages();
    preloadFonts();
  }

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) {
    finalizePreload();
  } else if (!completed && failsafeId === null) {
    failsafeId = window.setTimeout(() => {
      finalizePreload();
    }, FAILSAFE_TIMEOUT_MS);
  }

  return () => {
    mountCount = Math.max(0, mountCount - 1);
    if (mountCount === 0 && failsafeId !== null) {
      window.clearTimeout(failsafeId);
      failsafeId = null;
    }
  };
}

export function reportThreeProgress(pct: number) {
  if (completed) return;
  const bounded = Math.max(0, Math.min(90, pct * 0.9));
  if (bounded > scenePct) {
    scenePct = bounded;
    setLoadingStage('Compiling 3D Studio Rig');
    recomputeAndEmit();
  }
}

export function reportSceneReady() {
  finalizePreload();
}

export function reportFallbackReady() {
  finalizePreload();
}
