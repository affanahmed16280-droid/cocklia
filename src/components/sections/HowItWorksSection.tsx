'use client';

import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { scrollState, setUIHiwStep, setUISection, subscribeUI } from '@/lib/scrollStore';
import { useSmoothScroll } from '@/components/SmoothScrollProvider';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const STEPS = [
  {
    num: '01',
    title: 'Sound Detected',
    metric: '> 95 dB',
    status: 'Threshold Exceeded',
    desc: 'Microphones continuously monitor ambient sound and trigger instantly when audio exceeds the 95 dB alert threshold — the level of an approaching vehicle horn or siren.',
  },
  {
    num: '02',
    title: 'Direction Calculated',
    metric: 'TDOA · RIGHT',
    status: 'Quadrant Locked',
    desc: 'An onboard high-speed microcontroller analyzes the time-of-arrival difference between microphone capsules to pinpoint the quadrant: front, back, left, or right.',
  },
  {
    num: '03',
    title: 'Haptic Alert Fires',
    metric: '4 ACTUATORS',
    status: 'Right Pulse Active',
    desc: 'The corresponding vibration actuator on the wristband pulses with a distinct waveform. Four dedicated motors deliver clear, unmistakable directional information.',
  },
  {
    num: '04',
    title: 'User Moves Safely',
    metric: '360° · < 1 s',
    status: 'Full Coverage',
    desc: "Expands the wearer's existing forward visual confidence into complete 360° spatial coverage for autonomous urban navigation.",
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
      className={`relative z-10 border-t border-[#0F1714]/[0.10] ${
        reduced ? 'py-24' : 'h-[360vh]'
      }`}
    >
      <div
        className={`${
          reduced ? 'relative' : 'sticky top-0 h-[100svh]'
        } flex flex-col justify-between overflow-hidden pb-6 pt-20 md:justify-center md:pb-12 md:pt-24`}
      >
        <div className="mx-auto w-full max-w-[1380px] px-5 pt-2 md:px-10 md:pt-0">
          {/* Top header sits on clean frosted backing on narrow screens so it never collides with 3D cap */}
          <div className="max-w-[460px] border border-[#0F1714]/[0.10] bg-white/90 px-4 py-3 shadow-sm backdrop-blur-md md:border-0 md:bg-transparent md:p-0 md:shadow-none md:backdrop-blur-none">
            <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.2em] text-[#138A72] md:mb-3">
              02 / How It Works
            </p>
            <h2
              id="hiw-heading"
              className="font-display text-[clamp(1.5rem,3.6vw,3.1rem)] font-semibold leading-[1.03] tracking-[-0.04em] text-[#0F1714]"
            >
              From sound to safety.
              <span className="block text-[#4A5A54]">In under a second.</span>
            </h2>
          </div>
        </div>

        {/* Desktop: Left vertical step rail (3D scene occupies the open right 62% of viewport) */}
        <div className="mx-auto hidden w-full max-w-[1380px] px-5 md:mt-8 md:block md:px-10">
          <div className="max-w-[450px] border border-[#0F1714]/[0.12] bg-white/88 shadow-sm backdrop-blur-md">
            <ol className="divide-y divide-[#0F1714]/[0.10]" aria-label="Four detection steps">
              {STEPS.map((step, idx) => {
                const isActive = reduced || activeStep === idx;
                return (
                  <li key={step.num}>
                    <button
                      type="button"
                      onClick={() => jumpToStep(idx)}
                      className={`w-full px-5 py-4 text-left transition-colors ${
                        isActive ? 'bg-[#F5F7F6]' : 'hover:bg-[#F5F7F6]/60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span
                            className={`font-mono text-xs tabular-nums ${
                              isActive ? 'text-[#138A72]' : 'text-[#5E7069]'
                            }`}
                          >
                            {step.num}
                          </span>
                          <span
                            className={`font-display text-base font-medium tracking-tight ${
                              isActive ? 'text-[#0F1714]' : 'text-[#4A5A54]'
                            }`}
                          >
                            {step.title}
                          </span>
                        </div>
                        <span
                          className={`font-mono text-[10px] uppercase tracking-[0.14em] tabular-nums ${
                            idx === 0 && isActive
                              ? 'text-[#C93B37]'
                              : isActive
                                ? 'text-[#138A72]'
                                : 'text-[#5E7069]'
                          }`}
                        >
                          {step.metric}
                        </span>
                      </div>

                      {isActive && (
                        <p className="mt-2.5 text-[13.5px] leading-relaxed text-[#4A5A54]">
                          {step.desc}
                        </p>
                      )}
                    </button>
                  </li>
                );
              })}
            </ol>

            {/* Minimal footer telemetry bar */}
            <div className="flex items-center justify-between border-t border-[#0F1714]/[0.10] px-5 py-3 font-mono text-[11px] uppercase tracking-[0.14em]">
              <span className="text-[#5E7069]">Total Pipeline</span>
              <span className="text-[#138A72] tabular-nums">
                {current.status} · &lt; 1.0 s
              </span>
            </div>
          </div>
        </div>

        {/* Mobile (<768px): Compact bottom active card leaving top 54% unobstructed for 3D */}
        <div className="mx-auto mt-auto w-full max-w-[540px] px-5 md:hidden">
          <div className="border border-[#0F1714]/[0.14] bg-white/92 p-4 shadow-sm backdrop-blur-md">
            <div className="mb-2 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs text-[#138A72] tabular-nums">
                  {current.num} / 04
                </span>
                <span className="font-display text-base font-semibold text-[#0F1714]">
                  {current.title}
                </span>
              </div>
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#138A72] tabular-nums">
                {current.metric}
              </span>
            </div>
            <p className="text-xs leading-relaxed text-[#4A5A54]">{current.desc}</p>
            <div className="mt-3 flex gap-1.5">
              {STEPS.map((s, idx) => (
                <button
                  key={s.num}
                  type="button"
                  aria-label={`Jump to step ${s.num}: ${s.title}`}
                  onClick={() => jumpToStep(idx)}
                  className={`h-1 flex-1 transition-colors ${
                    idx <= activeStep ? 'bg-[#138A72]' : 'bg-[#0F1714]/[0.12]'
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
