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
    scrollState.reducedMotion = false;
    document.documentElement.classList.remove('motion-paused');

    // Single animation clock: Lenis autoRaf disabled, driven by gsap.ticker
    const lenis = new Lenis({
      autoRaf: false,
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.95,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', (e) => {
      scrollState.velocity = e.velocity;
      ScrollTrigger.update();
    });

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

    const unsubUI = subscribeUI((ui) => {
      setReducedMotion(ui.motionPaused);
      scrollState.reducedMotion = ui.motionPaused;
      document.documentElement.classList.toggle('motion-paused', ui.motionPaused);
      if (ui.motionPaused) {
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

    return () => {
      disposed = true;
      unsubUI();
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
