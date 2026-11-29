'use client';

import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { scrollState, subscribeUI } from '@/lib/scrollStore';

interface SmoothScrollContextValue {
  scrollTo: (target: string | number | HTMLElement, offset?: number) => void;
  reducedMotion: boolean;
}

const SmoothScrollContext = createContext<SmoothScrollContextValue>({
  scrollTo: () => {},
  reducedMotion: false,
});

export function useSmoothScroll() {
  return useContext(SmoothScrollContext);
}

export function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    let disposed = false;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const isReduced = media.matches;
    scrollState.reducedMotion = isReduced;
    setReducedMotion(isReduced);

    if (isReduced) {
      document.documentElement.classList.add('reduced-motion');
      return;
    }

    document.documentElement.classList.remove('reduced-motion');

    // Single animation clock: Lenis autoRaf disabled, driven by gsap.ticker
    const lenis = new Lenis({
      autoRaf: false,
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.95,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const globalTrigger = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        scrollState.progress = self.progress;
      },
    });

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Pause background page scroll when full-screen 3D Orbit Inspect mode is active
    const unsubInspect = subscribeUI((ui) => {
      if (ui.inspectMode) {
        lenis.stop();
      } else {
        lenis.start();
      }
    });

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!disposed) {
          ScrollTrigger.refresh();
        }
      });
    }

    const onResize = () => ScrollTrigger.refresh();
    window.addEventListener('resize', onResize, { passive: true });

    const onMediaChange = (e: MediaQueryListEvent) => {
      scrollState.reducedMotion = e.matches;
      setReducedMotion(e.matches);
    };
    media.addEventListener('change', onMediaChange);

    return () => {
      disposed = true;
      unsubInspect();
      media.removeEventListener('change', onMediaChange);
      window.removeEventListener('resize', onResize);
      globalTrigger.kill();
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const scrollTo = (target: string | number | HTMLElement, offset = 0) => {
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
  };

  return (
    <SmoothScrollContext.Provider value={{ scrollTo, reducedMotion }}>
      {children}
    </SmoothScrollContext.Provider>
  );
}
