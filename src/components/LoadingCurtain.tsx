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

    // Smooth incremental ramp up to ready state
    const interval = window.setInterval(() => {
      setPct((prev) => {
        if (prev >= targetPct) {
          if (prev >= 100) {
            window.clearInterval(interval);
            window.setTimeout(() => setDone(true), 220);
            window.setTimeout(() => setHidden(true), 820);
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
      className={`fixed inset-0 z-[150] flex flex-col justify-between bg-white p-6 md:p-12 transition-opacity duration-500 ease-out ${
        done ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
      aria-hidden={done}
    >
      <div className="flex items-center justify-between border-b border-[#0F1714]/[0.10] pb-4">
        <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#4A5A54]">
          Cochlea Cap · Acoustic Telemetry System
        </span>
        <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#5E7069]">
          Dhaka · Hardware Rev 05
        </span>
      </div>

      <div className="my-auto flex flex-col gap-4">
        <div className="flex items-baseline justify-between">
          <span className="font-mono text-xs uppercase tracking-[0.18em] text-[#5E7069]">
            Initializing Studio Scene
          </span>
          <span className="font-mono text-3xl font-medium tracking-tight text-[#0F1714] tabular-nums md:text-5xl">
            {String(pct).padStart(3, '0')}%
          </span>
        </div>
        <div className="h-px w-full bg-[#0F1714]/[0.10]">
          <div
            className="h-px bg-[#138A72] transition-[width] duration-150 ease-out"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.18em] text-[#5E7069]">
        <span>INMP441 + TinyML</span>
        <span>360° Directional Haptics</span>
      </div>
    </div>
  );
}
