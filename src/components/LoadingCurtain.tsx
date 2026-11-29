'use client';

import React, { useEffect, useState } from 'react';
import { setLoaded, setLoadingProgress, subscribeUI } from '@/lib/scrollStore';

export function LoadingCurtain() {
  const [pct, setPct] = useState(0);
  const [done, setDone] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let targetPct = 28;
    const unsub = subscribeUI((ui) => {
      targetPct = Math.max(targetPct, ui.loadingProgress);
      if (ui.isLoaded) {
        targetPct = 100;
      }
    });

    const interval = window.setInterval(() => {
      setPct((prev) => {
        if (prev >= targetPct) {
          if (prev >= 100) {
            window.clearInterval(interval);
            window.setTimeout(() => setDone(true), 220);
            window.setTimeout(() => setHidden(true), 960);
          }
          return prev;
        }
        const step = Math.max(2, Math.ceil((targetPct - prev) * 0.35));
        return Math.min(100, prev + step);
      });
    }, 30);

    // Failsafe guarantee: never block first paint longer than 1.6s even if WebGL or fonts lag
    const failsafe = window.setTimeout(() => {
      setLoadingProgress(100);
      setLoaded(true);
    }, 1600);

    return () => {
      unsub();
      window.clearInterval(interval);
      window.clearTimeout(failsafe);
    };
  }, []);

  if (hidden) return null;

  return (
    <div
      className={`fixed inset-0 z-[150] flex flex-col justify-between bg-canvas px-5 py-6 transition-opacity duration-[750ms] ease-quiet sm:px-8 lg:px-14 lg:py-10 ${
        done ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
      aria-hidden={done}
      role="status"
      aria-label={`Loading ${pct}%`}
    >
      <div className="flex items-center justify-between font-mono text-[10.5px] uppercase tracking-hud text-ink/40">
        <span>Cochlea Cap</span>
        <span className="hidden sm:inline">Engineered in Dhaka</span>
      </div>

      <div className="flex flex-col gap-5">
        <div className="flex items-end justify-between gap-6">
          <span className="font-mono text-[10.5px] uppercase tracking-hud text-ink/40">
            Initializing
          </span>
          <span className="font-display text-[clamp(3.5rem,10vw,9rem)] font-medium leading-none tracking-tightest text-ink tabular-nums">
            {String(pct).padStart(3, '0')}
          </span>
        </div>
        <div className="relative h-px w-full bg-ink/10">
          <div
            className="absolute inset-y-0 left-0 origin-left bg-ink/80 transition-transform duration-150 ease-out"
            style={{ width: '100%', transform: `scaleX(${pct / 100})` }}
          />
        </div>
      </div>
    </div>
  );
}
