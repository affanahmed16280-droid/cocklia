'use client';

import React, { useEffect, useRef, useState } from 'react';
import { startAssetPreload } from '@/lib/preloader';
import { subscribeUI } from '@/lib/scrollStore';

export function LoadingCurtain() {
  const [pct, setPct] = useState(0);
  const [stage, setStage] = useState('Initializing');
  const [isLoaded, setIsLoaded] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [done, setDone] = useState(false);
  const [hidden, setHidden] = useState(false);
  const targetPctRef = useRef(0);

  useEffect(() => {
    const stopPreload = startAssetPreload();

    const unsub = subscribeUI((ui) => {
      targetPctRef.current = Math.max(targetPctRef.current, ui.loadingProgress);
      setStage(ui.loadingStage);
      setReducedMotion(ui.reducedMotion);
      if (ui.isLoaded) {
        targetPctRef.current = 100;
        setIsLoaded(true);
      }
    });

    const interval = window.setInterval(() => {
      setPct((prev) => {
        const target = targetPctRef.current;
        if (prev >= target) return prev;
        const step = Math.max(1, Math.ceil((target - prev) * 0.3));
        return Math.min(100, prev + step);
      });
    }, 30);

    return () => {
      stopPreload();
      unsub();
      window.clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    if (reducedMotion) {
      setPct(100);
      setDone(true);
      setHidden(true);
      return;
    }
    if (pct < 100) return;

    const doneTimer = window.setTimeout(() => setDone(true), 240);
    const hideTimer = window.setTimeout(() => setHidden(true), 1100);
    return () => {
      window.clearTimeout(doneTimer);
      window.clearTimeout(hideTimer);
    };
  }, [pct, isLoaded, reducedMotion]);

  if (hidden) return null;

  return (
    <div
      className={`fixed inset-0 z-[150] flex flex-col justify-between bg-canvas px-5 py-6 transition-opacity duration-[800ms] ease-quiet sm:px-8 lg:px-14 lg:py-10 ${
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
          <span className="font-mono text-[10.5px] uppercase tracking-hud text-ink/40">{stage}</span>
          <span className="font-display text-[clamp(3.5rem,10vw,9rem)] font-medium leading-none tracking-tightest text-ink tabular-nums">
            {String(pct).padStart(3, '0')}
          </span>
        </div>
        <div className="relative h-px w-full bg-ink/10">
          <div
            className="absolute inset-y-0 left-0 origin-left bg-ink/80"
            style={{ width: '100%', transform: `scaleX(${pct / 100})` }}
          />
        </div>
      </div>
    </div>
  );
}
