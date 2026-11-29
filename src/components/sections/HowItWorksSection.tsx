'use client';

import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { Frame, HudLabel, LiveDot, SectionLabel } from '@/components/ui/primitives';
import {
  AlertDirection,
  scrollState,
  setAlertDirection,
  setUIHiwStep,
  setUISection,
  subscribeUI,
} from '@/lib/scrollStore';
import { useSmoothScroll } from '@/components/SmoothScrollProvider';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const DIRECTIONS: { id: AlertDirection; label: string }[] = [
  { id: 'right', label: 'Right' },
  { id: 'back', label: 'Behind' },
  { id: 'left', label: 'Left' },
  { id: 'front', label: 'Front' },
];

export function HowItWorksSection() {
  const containerRef = useRef<HTMLElement>(null);
  const { scrollTo } = useSmoothScroll();
  const [activeStep, setActiveStep] = useState(0);
  const [direction, setDirection] = useState<AlertDirection>('right');
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    setReduced(scrollState.reducedMotion);
    return subscribeUI((ui) => {
      setActiveStep(ui.hiwStep);
      setDirection(ui.alertDirection);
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
        scrollState.hiwProgress = 0.6;
        setUIHiwStep(2);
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

  const dirLabel = DIRECTIONS.find((d) => d.id === direction)?.label ?? 'Right';

  const steps = [
    {
      num: '01',
      title: 'Sound Detected',
      metric: 'INMP441 · 95 dB',
      status: '95 dB threshold crossed',
      desc: 'INMP441 MEMS microphones around the cap monitor ambient sound continuously. When a hazard crosses 95 dB — a horn, vehicle, or siren — capture triggers.',
    },
    {
      num: '02',
      title: 'Direction Calculated',
      metric: `TinyML · ${dirLabel}`,
      status: `${dirLabel} quadrant isolated`,
      desc: 'On-device TinyML compares microsecond arrival differences across the microphones and isolates the incoming direction locally on the cap.',
    },
    {
      num: '03',
      title: 'Haptic Alert on the wrist',
      metric: `Wristband · ${dirLabel}`,
      status: `Vibrating on ${dirLabel.toLowerCase()} side`,
      desc: `The wristband vibrates firmly on your ${dirLabel.toLowerCase()} side. No screen to check, no audio needed — direction is felt immediately through touch.`,
    },
    {
      num: '04',
      title: 'User can respond',
      metric: '360° · < 1 s',
      status: '360° response < 1 s',
      desc: 'You turn toward the alert, bring the approaching vehicle into your line of sight, and step clear — all in under a second.',
    },
  ];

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

  const current = steps[activeStep] ?? steps[0];

  return (
    <section
      ref={containerRef}
      id="how-it-works"
      aria-labelledby="hiw-heading"
      className={`relative z-10 border-t border-ink/10 ${reduced ? 'py-24' : 'h-[380vh]'}`}
    >
      <div
        className={`${
          reduced ? 'relative' : 'sticky top-0 h-[100svh]'
        } flex flex-col justify-between overflow-hidden pb-5 pt-20 md:justify-center md:pb-10 md:pt-20`}
      >
        <Frame className="pt-1 md:pt-0">
          <div className="max-w-[460px] bg-canvas/95 p-4 md:bg-transparent md:p-0">
            <SectionLabel className="mb-3 md:mb-4">How it works</SectionLabel>
            <h2
              id="hiw-heading"
              className="font-display text-[clamp(1.65rem,3.2vw,2.9rem)] font-medium leading-[1.04] tracking-display text-pure"
            >
              Sound to safety in under a second.
            </h2>
          </div>
        </Frame>

        {/* Desktop: Left vertical step rail keeping the right ~58% open for 3D camera beats */}
        <Frame className="hidden md:mt-7 md:block">
          <div className="max-w-[460px] border border-ink/15 bg-canvas">
            <ol className="divide-y divide-ink/10" aria-label="Four detection steps">
              {steps.map((step, idx) => {
                const isActive = reduced || activeStep === idx;
                return (
                  <li key={step.num}>
                    <button
                      type="button"
                      onClick={() => jumpToStep(idx)}
                      className={`w-full px-5 py-4 text-left transition-colors duration-300 ${
                        isActive ? 'bg-raised' : 'hover:bg-raised/60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span
                            className={`font-mono text-[11px] tabular-nums ${
                              isActive ? 'text-accent' : 'text-ink/40'
                            }`}
                          >
                            {step.num}
                          </span>
                          <span
                            className={`font-display text-[17px] font-medium tracking-[-0.02em] ${
                              isActive ? 'text-pure' : 'text-ink/60'
                            }`}
                          >
                            {step.title}
                          </span>
                        </div>
                        <span
                          className={`font-mono text-[11px] tabular-nums ${
                            isActive ? 'text-accent' : 'text-ink/40'
                          }`}
                        >
                          {step.metric}
                        </span>
                      </div>

                      {isActive && (
                        <p className="mt-2.5 text-[13.5px] leading-relaxed text-ink/70">
                          {step.desc}
                        </p>
                      )}
                    </button>
                  </li>
                );
              })}
            </ol>

            {/* Interactive Direction Simulator & Status Footer */}
            <div className="border-t border-ink/10 bg-raised px-5 py-3.5">
              <div className="flex items-center justify-between gap-3">
                <HudLabel>Test alert direction</HudLabel>
                <div className="flex items-center gap-1" role="group" aria-label="Test sound direction">
                  {DIRECTIONS.map((d) => {
                    const selected = direction === d.id;
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => setAlertDirection(d.id)}
                        aria-pressed={selected}
                        className={`rounded-full px-2.5 py-1 text-[11.5px] font-medium transition-colors ${
                          selected
                            ? 'bg-pure text-canvas'
                            : 'text-ink/60 hover:bg-canvas hover:text-pure'
                        }`}
                      >
                        {d.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-ink/10 pt-2.5">
                <HudLabel>Pipeline state</HudLabel>
                <span className="flex items-center gap-2 font-mono text-[11px] text-ink/80 tabular-nums">
                  <LiveDot active />
                  {current.status}
                </span>
              </div>
            </div>
          </div>
        </Frame>

        {/* Mobile (<768px): Compact bottom active card leaving top >52% clear for 3D */}
        <div className="mx-auto mt-auto w-full max-w-[540px] px-5 md:hidden">
          <div className="border border-ink/15 bg-canvas p-4">
            <div className="mb-2 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-[11px] text-accent tabular-nums">
                  {current.num} / 04
                </span>
                <span className="font-display text-[16px] font-medium tracking-[-0.02em] text-pure">
                  {current.title}
                </span>
              </div>
              <span className="font-mono text-[10.5px] text-accent tabular-nums">
                {current.metric}
              </span>
            </div>
            <p className="text-[12.5px] leading-relaxed text-ink/70">{current.desc}</p>

            <div className="mt-3 flex items-center justify-between gap-2 border-t border-ink/10 pt-2.5">
              <HudLabel>Direction</HudLabel>
              <div className="flex items-center gap-1" role="group" aria-label="Test sound direction">
                {DIRECTIONS.map((d) => {
                  const selected = direction === d.id;
                  return (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setAlertDirection(d.id)}
                      aria-pressed={selected}
                      className={`rounded-full px-2 py-0.5 text-[11px] font-medium transition-colors ${
                        selected ? 'bg-pure text-canvas' : 'text-ink/60'
                      }`}
                    >
                      {d.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-3 flex gap-1.5">
              {steps.map((s, idx) => (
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
