'use client';

import React, { useEffect, useState } from 'react';
import { setLoaded, setLoadingProgress, subscribeUI } from '@/lib/scrollStore';

export function LoadingCurtain() {
  const [pct, setPct] = useState(0);
  const [done, setDone] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setLoadingProgress(100);
      setLoaded(true);
      setPct(100);
      setDone(true);
      setHidden(true);
      return;
    }

    let targetPct = 32;
    let fadeTimer = 0;
    let hideTimer = 0;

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
            fadeTimer = window.setTimeout(() => setDone(true), 180);
            hideTimer = window.setTimeout(() => setHidden(true), 820);
          }
          return prev;
        }
        const step = Math.max(3, Math.ceil((targetPct - prev) * 0.38));
        return Math.min(100, prev + step);
      });
    }, 28);

    // Failsafe guarantee: never block first paint longer than 1.35s
    const failsafe = window.setTimeout(() => {
      setLoadingProgress(100);
      setLoaded(true);
    }, 1350);

    return () => {
      unsub();
      window.clearInterval(interval);
      window.clearTimeout(failsafe);
      window.clearTimeout(fadeTimer);
      window.clearTimeout(hideTimer);
    };
  }, []);

  if (hidden) return null;

  return (
    <div
      className={`fixed inset-0 z-[150] flex flex-col justify-between bg-canvas px-5 py-6 transition-opacity duration-[650ms] ease-quiet sm:px-8 lg:px-14 lg:py-10 ${
        done ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
      aria-hidden={done}
      role="status"
      aria-label={`Loading ${pct}%`}
    >
      <div className="flex items-center justify-between text-[13px] font-medium tracking-[-0.01em] text-ink/60">
        <span className="flex items-center gap-2.5">
          <span aria-hidden="true" className="h-[6px] w-[6px] rounded-full bg-accent" />
          Cochlea Cap
        </span>
        <span className="hidden text-ink/40 sm:inline">Engineered in Dhaka</span>
      </div>

      <div className="flex flex-col gap-5">
        <div className="flex items-end justify-between gap-6">
          <span className="text-[13px] font-medium text-ink/45">Preparing studio</span>
          <span className="font-display text-[clamp(3.25rem,9vw,8rem)] font-medium leading-none tracking-tightest text-pure tabular-nums">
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
