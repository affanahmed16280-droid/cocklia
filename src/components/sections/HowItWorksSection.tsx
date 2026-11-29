'use client';

import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { Eyebrow, Frame, HudLabel, LiveDot } from '@/components/ui/primitives';
import { scrollState, setUIHiwStep, setUISection, subscribeUI } from '@/lib/scrollStore';
import { useSmoothScroll } from '@/components/SmoothScrollProvider';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const STEPS = [
  {
    num: '01',
    title: 'Sound detected.',
    metric: 'INMP441 · 95 dB',
    status: 'Threshold crossed',
    desc: 'INMP441 microphones on the cap listen continuously. When a sound crosses 95 dB — a horn, a siren — the system wakes.',
  },
  {
    num: '02',
    title: 'Direction calculated.',
    metric: 'TinyML · Right',
    status: 'Quadrant locked',
    desc: 'On-device TinyML compares the signal across the microphones and resolves where it came from. Nothing leaves the cap.',
  },
  {
    num: '03',
    title: 'Your wrist answers.',
    metric: 'Wristband · Right',
    status: 'Pulse active',
    desc: 'The wristband vibrates on the matching side. No screen to check, no sound to hear — the direction is simply felt.',
  },
  {
    num: '04',
    title: 'You move safely.',
    metric: '360° · < 1 s',
    status: 'Full coverage',
    desc: 'You turn, you see it, you step aside. Awareness that once ended at your field of view now reaches all the way around you.',
  },
];

export function HowItWorksSection() {
  const containerRef = useRef<HTMLElement>(null);
  const { scrollTo } = useSmoothScroll();
  const [activeStep, setActiveStep] = useState(0);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    setReduced(scrollState.reducedMotion);
    return subscribeUI((ui) => {
      setActiveStep(ui.hiwStep);
    });
  }, []);

  useGSAP(
    () => {
      if (!containerRef.current) return;

      ScrollTrigger.create({
        trigger: containerRef.current,
        start: 'top center',
        end: 'bottom center',
        onEnter: () => setUISection(2),
        onEnterBack: () => setUISection(2),
      });

      if (scrollState.reducedMotion) {
        scrollState.hiwProgress = 0.85;
        setUIHiwStep(3);
        return;
      }

      ScrollTrigger.create({
        trigger: containerRef.current,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        onUpdate: (self) => {
          scrollState.hiwProgress = self.progress;
          const idx = Math.min(3, Math.floor(self.progress * 4));
          setUIHiwStep(idx);
        },
      });
    },
    { scope: containerRef }
  );

  const jumpToStep = (idx: number) => {
    if (!containerRef.current) return;
    if (scrollState.reducedMotion) {
      const targetProgress = (idx + 0.5) / 4;
      scrollState.hiwProgress = targetProgress;
      setUIHiwStep(idx);
      return;
    }
    const rect = containerRef.current.getBoundingClientRect();
    const sectionTop = window.scrollY + rect.top;
    const scrollable = Math.max(1, containerRef.current.offsetHeight - window.innerHeight);
    const targetY = sectionTop + scrollable * ((idx + 0.35) / 4);
    scrollTo(targetY);
  };

  const current = STEPS[activeStep] ?? STEPS[0];

  return (
    <section
      ref={containerRef}
      id="how-it-works"
      aria-labelledby="hiw-heading"
      className={`relative z-10 border-t border-ink/[0.08] ${
        reduced ? 'py-24' : 'h-[360vh]'
      }`}
    >
      <div
        className={`${
          reduced ? 'relative' : 'sticky top-0 h-[100svh]'
        } flex flex-col justify-between overflow-hidden pb-6 pt-20 md:justify-center md:pb-12 md:pt-24`}
      >
        <Frame className="pt-2 md:pt-0">
          <div className="max-w-[460px] border border-ink/[0.10] bg-canvas/85 px-4 py-3 backdrop-blur-md md:border-0 md:bg-transparent md:p-0 md:backdrop-blur-none">
            <Eyebrow index="03" label="How it works" className="mb-3 md:mb-4" />
            <h2
              id="hiw-heading"
              className="font-display text-[clamp(1.65rem,3.4vw,3rem)] font-medium leading-[1.03] tracking-display text-ink"
            >
              Sound to safety.
              <span className="block text-ink/35">In under a second.</span>
            </h2>
          </div>
        </Frame>

        {/* Desktop: Left vertical step rail (3D scene occupies the open right 62% of viewport) */}
        <Frame className="hidden md:mt-8 md:block">
          <div className="max-w-[450px] border border-ink/[0.12] bg-canvas/85 backdrop-blur-md">
            <ol className="divide-y divide-ink/[0.08]" aria-label="Four detection steps">
              {STEPS.map((step, idx) => {
                const isActive = reduced || activeStep === idx;
                return (
                  <li key={step.num}>
                    <button
                      type="button"
                      onClick={() => jumpToStep(idx)}
                      className={`w-full px-5 py-4 text-left transition-colors duration-300 ${
                        isActive ? 'bg-raised/90' : 'hover:bg-raised/50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span
                            className={`font-mono text-[11px] tabular-nums ${
                              isActive ? 'text-accent' : 'text-ink/35'
                            }`}
                          >
                            {step.num}
                          </span>
                          <span
                            className={`font-display text-[17px] font-medium tracking-[-0.02em] ${
                              isActive ? 'text-ink' : 'text-ink/55'
                            }`}
                          >
                            {step.title}
                          </span>
                        </div>
                        <span
                          className={`font-mono text-[10px] uppercase tracking-hud tabular-nums ${
                            isActive ? 'text-accent' : 'text-ink/35'
                          }`}
                        >
                          {step.metric}
                        </span>
                      </div>

                      {isActive && (
                        <p className="mt-2.5 text-[13.5px] leading-relaxed text-ink/60">
                          {step.desc}
                        </p>
                      )}
                    </button>
                  </li>
                );
              })}
            </ol>

            {/* Minimal footer telemetry bar */}
            <div className="flex items-center justify-between border-t border-ink/[0.08] px-5 py-3">
              <HudLabel>Pipeline</HudLabel>
              <span className="flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-hud text-ink/75 tabular-nums">
                <LiveDot active />
                {current.status} · &lt; 1 s
              </span>
            </div>
          </div>
        </Frame>

        {/* Mobile (<768px): Compact bottom active card leaving top 54% unobstructed for 3D */}
        <div className="mx-auto mt-auto w-full max-w-[540px] px-5 md:hidden">
          <div className="border border-ink/[0.12] bg-canvas/90 p-4 backdrop-blur-md">
            <div className="mb-2 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-[11px] text-accent tabular-nums">
                  {current.num} / 04
                </span>
                <span className="font-display text-[16px] font-medium tracking-[-0.02em] text-ink">
                  {current.title}
                </span>
              </div>
              <span className="font-mono text-[10px] uppercase tracking-hud text-accent tabular-nums">
                {current.metric}
              </span>
            </div>
            <p className="text-[12.5px] leading-relaxed text-ink/60">{current.desc}</p>
            <div className="mt-3 flex gap-1.5">
              {STEPS.map((s, idx) => (
                <button
                  key={s.num}
                  type="button"
                  aria-label={`Jump to step ${s.num}: ${s.title}`}
                  onClick={() => jumpToStep(idx)}
                  className={`h-[2px] flex-1 transition-colors ${
                    idx <= activeStep ? 'bg-accent' : 'bg-ink/15'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
