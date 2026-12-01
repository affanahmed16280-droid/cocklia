'use client';

import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { FRAME_COUNT, FRAME_LANDMARKS, frameUrl } from '@/lib/framesConfig';
import {
  getUIState,
  scrollState,
  setLoaded,
  setLoadingProgress,
} from '@/lib/scrollStore';

const PRIORITY_ANCHORS = [
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18,
  30, 38, 60, 88, 118, 149, 181,
];

function computeTargetNorm(): number {
  const {
    section,
    heroProgress,
    hiwProgress,
    engProgress,
    missionProgress,
    hoveredPart,
    selectedPart,
    reducedMotion,
  } = scrollState;

  if (reducedMotion) {
    const ui = getUIState();
    if (section === 0) return FRAME_LANDMARKS.heroStart;
    if (section === 1) return FRAME_LANDMARKS.hiwStart;
    if (section === 2) {
      const stepTargets = [0.16, 0.33, 0.65, 0.96];
      return stepTargets[ui.hiwStep] ?? 0.33;
    }
    if (section === 3) return FRAME_LANDMARKS.engScrollStart;
    if (section === 4) {
      const focusPart = hoveredPart ?? selectedPart ?? ui.engPart;
      if (focusPart === 'mics') return FRAME_LANDMARKS.engMics;
      if (focusPart === 'mcu') return FRAME_LANDMARKS.engMcu;
      if (focusPart === 'band') return FRAME_LANDMARKS.engBand;
      return FRAME_LANDMARKS.engMics;
    }
    if (section === 5) return FRAME_LANDMARKS.missionStart;
    return FRAME_LANDMARKS.missionEnd;
  }

  if (section === 0) {
    return (
      FRAME_LANDMARKS.heroStart +
      heroProgress * (FRAME_LANDMARKS.heroEnd - FRAME_LANDMARKS.heroStart)
    );
  }
  if (section === 1) {
    // Quietly reset behind opaque Problem section so How It Works opens cleanly at frame 1
    return FRAME_LANDMARKS.hiwStart;
  }
  if (section === 2) {
    return (
      FRAME_LANDMARKS.hiwStart +
      hiwProgress * (FRAME_LANDMARKS.hiwEnd - FRAME_LANDMARKS.hiwStart)
    );
  }
  if (section === 3) {
    // Pre-position behind opaque Research section so Engineering opens smoothly on macro cap
    return FRAME_LANDMARKS.engScrollStart;
  }
  if (section === 4) {
    const focusPart = hoveredPart ?? selectedPart;
    if (focusPart === 'mics') return FRAME_LANDMARKS.engMics;
    if (focusPart === 'mcu') return FRAME_LANDMARKS.engMcu;
    if (focusPart === 'band') return FRAME_LANDMARKS.engBand;
    return (
      FRAME_LANDMARKS.engScrollStart +
      engProgress * (FRAME_LANDMARKS.engScrollEnd - FRAME_LANDMARKS.engScrollStart)
    );
  }
  if (section === 5) {
    // Pre-position behind opaque Roadmap section for Mission's closing crane shot
    return FRAME_LANDMARKS.missionStart;
  }
  return (
    FRAME_LANDMARKS.missionStart +
    missionProgress * (FRAME_LANDMARKS.missionEnd - FRAME_LANDMARKS.missionStart)
  );
}

export function ScrollVideoCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    let disposed = false;
    const frames = new Array<HTMLImageElement | null>(FRAME_COUNT).fill(null);
    const loadedFlags = new Array<boolean>(FRAME_COUNT).fill(false);

    let viewW = 0;
    let viewH = 0;
    let currentNorm = 0;
    let lastDrawnIndex = -1;
    let needsRedraw = true;

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      viewW = window.innerWidth;
      viewH = window.innerHeight;
      canvas.width = Math.round(viewW * dpr);
      canvas.height = Math.round(viewH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      needsRedraw = true;
    };

    const findBestLoadedImage = (targetIdx0: number): HTMLImageElement | null => {
      if (loadedFlags[targetIdx0] && frames[targetIdx0]) {
        return frames[targetIdx0];
      }
      for (let offset = 1; offset < FRAME_COUNT; offset++) {
        const up = targetIdx0 + offset;
        if (up < FRAME_COUNT && loadedFlags[up] && frames[up]) {
          return frames[up];
        }
        const down = targetIdx0 - offset;
        if (down >= 0 && loadedFlags[down] && frames[down]) {
          return frames[down];
        }
      }
      return null;
    };

    const drawFrame = (idx0: number) => {
      if (viewW === 0 || viewH === 0) return;
      const img = findBestLoadedImage(idx0);

      ctx.fillStyle = '#0B0C0E';
      ctx.fillRect(0, 0, viewW, viewH);

      if (!img || !img.naturalWidth || !img.naturalHeight) return;

      const isMobile = viewW < 768;
      const imgAspect = img.naturalWidth / img.naturalHeight;
      const viewAspect = viewW / viewH;

      let drawW: number;
      let drawH: number;
      let dx: number;
      let dy: number;

      if (isMobile) {
        // Position the hardware cleanly below compact top section titles on mobile
        drawW = Math.max(viewW * 1.38, 500);
        drawH = drawW / imgAspect;
        dx = viewW * 0.5 - drawW * 0.67;
        dy = Math.max(114, viewH * 0.145);
      } else if (viewAspect >= imgAspect) {
        drawW = viewW;
        drawH = drawW / imgAspect;
        dx = 0;
        dy = (viewH - drawH) * 0.5;
      } else {
        drawH = viewH;
        drawW = drawH * imgAspect;
        const anchorX = viewAspect < 1.35 ? 0.64 : 0.52;
        dx = viewW * anchorX - drawW * anchorX;
        dy = 0;
      }

      ctx.drawImage(img, dx, dy, drawW, drawH);
      lastDrawnIndex = idx0;
      needsRedraw = false;
    };

    const loadSingleFrame = (oneBasedIdx: number): Promise<void> => {
      const idx0 = oneBasedIdx - 1;
      if (idx0 < 0 || idx0 >= FRAME_COUNT || frames[idx0]) {
        return Promise.resolve();
      }
      return new Promise((resolve) => {
        const img = new Image();
        img.decoding = 'async';
        frames[idx0] = img;
        const finish = () => {
          if (!disposed) {
            if (img.naturalWidth > 0) {
              loadedFlags[idx0] = true;
              if (idx0 === 0 || lastDrawnIndex === -1 || idx0 === lastDrawnIndex) {
                needsRedraw = true;
              }
            }
          }
          resolve();
        };
        img.onload = () => {
          if (typeof img.decode === 'function') {
            img.decode().then(finish, finish);
          } else {
            finish();
          }
        };
        img.onerror = () => resolve();
        img.src = frameUrl(oneBasedIdx);
      });
    };

    const streamRemainingFrames = async () => {
      const prioritySet = new Set(PRIORITY_ANCHORS);
      const remaining: number[] = [];
      for (let i = 1; i <= FRAME_COUNT; i++) {
        if (!prioritySet.has(i)) remaining.push(i);
      }

      const BATCH_SIZE = 10;
      for (let i = 0; i < remaining.length; i += BATCH_SIZE) {
        if (disposed) return;
        const batch = remaining.slice(i, i + BATCH_SIZE);
        await Promise.all(batch.map(loadSingleFrame));
      }
    };

    const preloadPriority = async () => {
      const uniquePriority = Array.from(new Set(PRIORITY_ANCHORS)).filter(
        (n) => n >= 1 && n <= FRAME_COUNT
      );
      let completed = 0;
      const total = uniquePriority.length;

      await loadSingleFrame(1);
      completed++;
      setLoadingProgress(35 + Math.round((completed / total) * 65));
      needsRedraw = true;

      await Promise.all(
        uniquePriority.slice(1).map((n) =>
          loadSingleFrame(n).then(() => {
            completed++;
            if (!disposed) {
              setLoadingProgress(35 + Math.round((completed / total) * 65));
            }
          })
        )
      );

      if (!disposed) {
        setLoadingProgress(100);
        setLoaded(true);
        void streamRemainingFrames();
      }
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });
    void preloadPriority();

    const failsafe = window.setTimeout(() => {
      if (!disposed) {
        setLoadingProgress(100);
        setLoaded(true);
      }
    }, 1600);

    const tick = (_time: number, deltaMs: number) => {
      if (disposed) return;
      const dt = Math.min(0.05, (deltaMs || 16.6) / 1000);
      const targetNorm = computeTargetNorm();

      if (scrollState.reducedMotion) {
        currentNorm = targetNorm;
      } else {
        const diff = targetNorm - currentNorm;
        if (Math.abs(diff) < 0.00035) {
          currentNorm = targetNorm;
        } else {
          currentNorm += diff * (1 - Math.exp(-10.5 * dt));
        }
      }

      const targetIdx0 = Math.max(
        0,
        Math.min(FRAME_COUNT - 1, Math.round(currentNorm * (FRAME_COUNT - 1)))
      );

      if (needsRedraw || targetIdx0 !== lastDrawnIndex) {
        drawFrame(targetIdx0);
      }
    };

    gsap.ticker.add(tick);

    return () => {
      disposed = true;
      window.clearTimeout(failsafe);
      window.removeEventListener('resize', resize);
      gsap.ticker.remove(tick);
    };
  }, []);

  return (
    <>
      <div
        id="scroll-canvas-wrap"
        className="pointer-events-none fixed inset-0 z-[1] bg-canvas"
        aria-hidden="true"
      >
        <canvas ref={canvasRef} className="block h-full w-full" />
      </div>

      {/* Seamless #0B0C0E edge feathering: desktop protects left text rail, mobile frames upper hardware */}
      <div
        className="pointer-events-none fixed inset-0 z-[2] hidden md:block"
        aria-hidden="true"
        style={{
          background:
            'linear-gradient(90deg, rgba(11,12,14,0.86) 0%, rgba(11,12,14,0.22) 26%, rgba(11,12,14,0) 44%, rgba(11,12,14,0) 92%, rgba(11,12,14,0.65) 100%), radial-gradient(ellipse 92% 90% at 64% 48%, rgba(11,12,14,0) 64%, rgba(11,12,14,0.82) 100%)',
        }}
      />
      <div
        className="pointer-events-none fixed inset-0 z-[2] md:hidden"
        aria-hidden="true"
        style={{
          background:
            'linear-gradient(180deg, rgba(11,12,14,0.85) 0%, rgba(11,12,14,0) 17%, rgba(11,12,14,0) 48%, rgba(11,12,14,0.94) 60%, rgba(11,12,14,1) 100%)',
        }}
      />
    </>
  );
}
