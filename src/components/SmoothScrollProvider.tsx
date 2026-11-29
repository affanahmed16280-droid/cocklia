'use client';

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  scrollState,
  setReducedMotionState,
  subscribeUI,
} from '@/lib/scrollStore';

interface SmoothScrollContextValue {
  scrollTo: (target: string | number | HTMLElement, offset?: number) => void;
  reducedMotion: boolean;
  pauseScroll: () => void;
  resumeScroll: () => void;
}

const SmoothScrollContext = createContext<SmoothScrollContextValue>({
  scrollTo: () => {},
  reducedMotion: false,
  pauseScroll: () => {},
  resumeScroll: () => {},
});

export function useSmoothScroll() {
  return useContext(SmoothScrollContext);
}

export function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  // Sync prefers-reduced-motion reliably on mount and whenever OS preference changes
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');

    const applyReducedMotion = (matches: boolean) => {
      setReducedMotionState(matches);
      setReducedMotion(matches);
      document.documentElement.classList.toggle('reduced-motion', matches);
    };

    applyReducedMotion(media.matches);

    const onMediaChange = (e: MediaQueryListEvent) => {
      applyReducedMotion(e.matches);
    };
    media.addEventListener('change', onMediaChange);

    return () => {
      media.removeEventListener('change', onMediaChange);
    };
  }, []);

  // Single animation clock: Lenis (autoRaf: false) + ScrollTrigger driven by gsap.ticker
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });

    let disposed = false;
    let lenis: Lenis | null = null;
    let tick: ((time: number) => void) | null = null;

    if (!reducedMotion) {
      lenis = new Lenis({
        autoRaf: false,
        lerp: 0.09,
        smoothWheel: true,
        wheelMultiplier: 0.95,
      });
      lenisRef.current = lenis;

      lenis.on('scroll', ScrollTrigger.update);

      tick = (time: number) => {
        lenis?.raf(time * 1000);
      };

      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    } else {
      lenisRef.current = null;
    }

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        start: 0,
        end: 'max',
        onUpdate: (self) => {
          scrollState.progress = self.progress;
        },
      });
    });

    // Freeze page scroll while interactive 3D Orbit Inspect mode owns wheel/pointer gestures
    const unsubInspect = subscribeUI((ui) => {
      if (!lenis) return;
      if (ui.inspectMode) {
        lenis.stop();
      } else {
        lenis.start();
      }
    });

    // Debounced width-only resize refresh (prevents mobile URL bar height jitter)
    let lastWidth = window.innerWidth;
    let resizeTimer: number | null = null;
    const onResize = () => {
      if (window.innerWidth === lastWidth) return;
      lastWidth = window.innerWidth;
      if (resizeTimer !== null) {
        window.clearTimeout(resizeTimer);
      }
      resizeTimer = window.setTimeout(() => {
        if (!disposed) {
          ScrollTrigger.refresh();
        }
      }, 150);
    };
    window.addEventListener('resize', onResize, { passive: true });

    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!disposed) {
          ScrollTrigger.refresh();
        }
      });
    }

    return () => {
      disposed = true;
      unsubInspect();
      window.removeEventListener('resize', onResize);
      if (resizeTimer !== null) {
        window.clearTimeout(resizeTimer);
      }
      ctx.revert();
      if (tick) {
        gsap.ticker.remove(tick);
      }
      if (lenis) {
        lenis.destroy();
      }
      lenisRef.current = null;
    };
  }, [reducedMotion]);

  const pauseScroll = useCallback(() => {
    lenisRef.current?.stop();
  }, []);

  const resumeScroll = useCallback(() => {
    lenisRef.current?.start();
  }, []);

  const scrollTo = useCallback(
    (target: string | number | HTMLElement, offset = 0) => {
      if (scrollState.reducedMotion || !lenisRef.current) {
        if (typeof target === 'number') {
          window.scrollTo({ top: target });
        } else if (typeof target === 'string') {
          const el = document.querySelector(target);
          if (el) el.scrollIntoView({ behavior: 'auto' });
        } else {
          target.scrollIntoView({ behavior: 'auto' });
        }
        return;
      }

      lenisRef.current.scrollTo(target, {
        offset,
        duration: 1.4,
        easing: (t) => 1 - Math.pow(1 - t, 4),
      });
    },
    []
  );

  return (
    <SmoothScrollContext.Provider
      value={{ scrollTo, reducedMotion, pauseScroll, resumeScroll }}
    >
      {children}
    </SmoothScrollContext.Provider>
  );
}
