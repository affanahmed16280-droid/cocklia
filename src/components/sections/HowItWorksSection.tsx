'use client';

import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ScrollSection } from '@/components/layout/ScrollSection';
import { useSmoothScroll } from '@/components/SmoothScrollProvider';
import { DirectionDial } from '@/components/ui/DirectionDial';
import { displayL, Eyebrow, Frame, HudLabel } from '@/components/ui/primitives';
import { SECTION_BY_ID } from '@/config/sections';
import { setSectionProgress, setUIHiwStep, subscribeUI } from '@/lib/scrollStore';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export interface HowItWorksBeat {
  num: string;
  verb: string;
  title: string;
  body: string;
  telemetry: { label: string; value: string }[];
}

export const HOW_IT_WORKS_BEATS: HowItWorksBeat[] = [
  {
    num: '01',
    verb: 'Detect',
    title: 'Sound detected.',
    body: 'INMP441 microphones on the cap listen continuously. When a sound crosses 95 dB — a horn, a siren — the system wakes.',
    telemetry: [
      { label: 'Sensor', value: 'INMP441' },
      { label: 'Threshold', value: '95 dB' },
    ],
  },
  {
    num: '02',
    verb: 'Locate',
    title: 'Direction calculated.',
    body: 'On-device TinyML compares the signal across the microphones and resolves where it came from. Nothing leaves the cap.',
    telemetry: [
      { label: 'Processing', value: 'TinyML' },
      { label: 'Result', value: 'Right' },
    ],
  },
  {
    num: '03',
    verb: 'Alert',
    title: 'Your wrist answers.',
    body: 'The wristband vibrates on the matching side. No screen to check, no sound to hear — the direction is simply felt.',
    telemetry: [
      { label: 'Output', value: 'Wristband' },
      { label: 'Side', value: 'Right' },
    ],
  },
  {
    num: '04',
    verb: 'Move',
    title: 'You move safely.',
    body: 'You turn, you see it, you step aside. Awareness that once ended at your field of view now reaches all the way around you.',
    telemetry: [
      { label: 'Coverage', value: '360°' },
      { label: 'Sound to wrist', value: '< 1 s' },
    ],
  },
];

export interface HowItWorksSectionProps {
  headerSlot?: React.ReactNode;
  stepsSlot?: React.ReactNode;
  beats?: HowItWorksBeat[];
}

export function HowItWorksSection({
  headerSlot,
  stepsSlot,
  beats = HOW_IT_WORKS_BEATS,
}: HowItWorksSectionProps) {
  const containerRef = useRef<HTMLElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const progressMobileRef = useRef<HTMLDivElement>(null);
  const { scrollTo, reducedMotion } = useSmoothScroll();
  const [activeStep, setActiveStep] = useState(0);
  const meta = SECTION_BY_ID['how-it-works'];

  useEffect(() => subscribeUI((ui) => setActiveStep(ui.hiwStep)), []);

  useGSAP(
    () => {
      if (!containerRef.current) return;

      if (reducedMotion) {
        setSectionProgress(2, 0.85);
        setUIHiwStep(3);
        return;
      }

      ScrollTrigger.create({
        trigger: containerRef.current,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        onUpdate: (self) => {
          const p = self.progress;
          setSectionProgress(2, p);
          setUIHiwStep(Math.min(3, Math.floor(p * 4)));
          const t = `scaleX(${p.toFixed(4)})`;
          if (progressRef.current) progressRef.current.style.transform = t;
          if (progressMobileRef.current) progressMobileRef.current.style.transform = t;
        },
      });

      gsap.from('.hiw-intro', {
        y: 24,
        opacity: 0,
        duration: 1.2,
        stagger: 0.08,
        ease: 'expo.out',
        scrollTrigger: { trigger: containerRef.current, start: 'top 70%', once: true },
      });
    },
    { scope: containerRef, dependencies: [reducedMotion], revertOnUpdate: true }
  );

  const jumpToStep = (idx: number) => {
    if (!containerRef.current) return;
    if (reducedMotion) return;
    const rect = containerRef.current.getBoundingClientRect();
    const top = window.scrollY + rect.top;
    const scrollable = Math.max(1, containerRef.current.offsetHeight - window.innerHeight);
    scrollTo(top + scrollable * ((idx + 0.3) / 4));
  };

  /* ───────────── Reduced motion: static, fully legible sequence ───────────── */
  if (reducedMotion) {
    return (
      <ScrollSection
        ref={containerRef}
        sectionId="how-it-works"
        ariaLabelledBy="hiw-heading"
        trackProgress={false}
        className="relative z-10 bg-canvas py-32"
      >
        <Frame>
          {headerSlot ?? (
            <header>
              <Eyebrow index={meta.num} label="How it works" className="mb-10" />
              <h2 id="hiw-heading" className={displayL}>
                Sound to safety.
                <span className="block text-ink/35">In under a second.</span>
              </h2>
            </header>
          )}
          {stepsSlot ?? (
            <ol className="mt-20 grid grid-cols-1 border-t border-ink/[0.1] md:grid-cols-2 lg:grid-cols-4">
              {beats.map((b) => (
                <li key={b.num} className="border-b border-ink/[0.08] py-10 lg:border-b-0 lg:border-r lg:px-8 lg:first:pl-0 lg:last:border-r-0">
                  <HudLabel>
                    {b.num} — {b.verb}
                  </HudLabel>
                  <h3 className="mt-6 font-display text-[28px] font-medium tracking-display text-ink">
                    {b.title}
                  </h3>
                  <p className="mt-4 text-[15px] leading-relaxed text-ink/55">{b.body}</p>
                </li>
              ))}
            </ol>
          )}
          <DirectionDial step={3} className="mt-16 h-[200px] w-[200px]" />
        </Frame>
      </ScrollSection>
    );
  }

  /* ───────────── Cinematic pinned sequence ───────────── */
  return (
    <ScrollSection
      ref={containerRef}
      sectionId="how-it-works"
      ariaLabelledBy="hiw-heading"
      trackProgress={false}
      className="relative z-10 h-[440vh]"
    >
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {/* Mobile-only scrim so copy reads over the model; desktop keeps the stage clean */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[58%] bg-gradient-to-t from-canvas via-canvas/90 to-transparent md:hidden"
        />

        <Frame className="relative flex h-full flex-col pb-6 pt-20 md:pb-10 md:pt-28">
          {/* Header row */}
          {headerSlot ?? (
            <div className="flex items-start justify-between gap-6">
              <div>
                <Eyebrow index={meta.num} label="How it works" className="hiw-intro mb-5 md:mb-7" />
                <h2
                  id="hiw-heading"
                  className="hiw-intro font-display text-[clamp(1.6rem,3vw,2.75rem)] font-medium leading-[1.02] tracking-display text-ink"
                >
                  Sound to safety.
                  <span className="block text-ink/35">In under a second.</span>
                </h2>
              </div>
              <DirectionDial
                step={activeStep}
                className="hiw-intro h-[104px] w-[104px] shrink-0 md:hidden"
              />
            </div>
          )}

          {stepsSlot ?? (
            <>
              {/* Beat stage — all beats share one grid cell and crossfade */}
              <div className="mt-auto grid md:mb-14 md:mt-auto md:max-w-[560px]">
                {beats.map((b, idx) => {
                  const state = idx === activeStep ? 'active' : idx < activeStep ? 'past' : 'future';
                  return (
                    <article
                      key={b.num}
                      aria-hidden={state !== 'active'}
                      className={`col-start-1 row-start-1 transition-all duration-[900ms] ease-quiet ${
                        state === 'active'
                          ? 'translate-y-0 opacity-100 blur-0'
                          : state === 'past'
                            ? 'pointer-events-none -translate-y-6 opacity-0'
                            : 'pointer-events-none translate-y-6 opacity-0'
                      }`}
                    >
                      <div className="flex items-baseline gap-4">
                        <span className="font-display text-[clamp(3.5rem,7vw,6.5rem)] font-medium leading-none tracking-tightest text-ink/[0.14] tabular-nums">
                          {b.num}
                        </span>
                        <HudLabel className="text-ink/50">{b.verb}</HudLabel>
                      </div>
                      <h3 className="mt-3 font-display text-[clamp(2.1rem,4.6vw,4.4rem)] font-medium leading-[0.98] tracking-display text-ink md:mt-5">
                        {b.title}
                      </h3>
                      <p className="mt-4 max-w-[42ch] text-[14.5px] leading-[1.6] text-ink/60 md:mt-6 md:text-[17px]">
                        {b.body}
                      </p>
                      <dl className="mt-5 flex gap-10 md:mt-8">
                        {b.telemetry.map((t) => (
                          <div key={t.label}>
                            <dt>
                              <HudLabel>{t.label}</HudLabel>
                            </dt>
                            <dd className="mt-1.5 font-mono text-[13px] tabular-nums text-ink">
                              {t.value}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    </article>
                  );
                })}
              </div>

              {/* Desktop dial — quiet HUD, bottom right, clear of the model */}
              <div className="pointer-events-none absolute bottom-36 right-5 hidden sm:right-8 md:block lg:right-14">
                <DirectionDial step={activeStep} className="h-[200px] w-[200px] lg:h-[220px] lg:w-[220px]" />
              </div>

              {/* Timeline: 1px track, scrubbed fill, four beats */}
              <nav aria-label="How it works steps" className="mt-8 md:mt-0">
                <div className="relative h-px w-full bg-ink/[0.12]">
                  <div
                    ref={progressRef}
                    className="absolute inset-0 hidden origin-left bg-ink/80 md:block"
                    style={{ transform: 'scaleX(0)' }}
                  />
                  <div
                    ref={progressMobileRef}
                    className="absolute inset-0 origin-left bg-ink/80 md:hidden"
                    style={{ transform: 'scaleX(0)' }}
                  />
                </div>
                <ol className="grid grid-cols-4">
                  {beats.map((b, idx) => {
                    const isActive = idx === activeStep;
                    return (
                      <li key={b.num}>
                        <button
                          type="button"
                          onClick={() => jumpToStep(idx)}
                          aria-current={isActive ? 'step' : undefined}
                          className="group flex w-full flex-col items-start gap-1 pt-4 text-left"
                        >
                          <span
                            className={`font-mono text-[10.5px] tabular-nums transition-colors duration-500 ${
                              isActive ? 'text-ink' : 'text-ink/30 group-hover:text-ink/60'
                            }`}
                          >
                            {b.num}
                          </span>
                          <span
                            className={`hidden font-mono text-[10.5px] uppercase tracking-hud transition-colors duration-500 sm:block ${
                              isActive ? 'text-ink/80' : 'text-ink/30 group-hover:text-ink/60'
                            }`}
                          >
                            {b.verb}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ol>
                <div className="mt-4 hidden justify-between font-mono text-[10px] uppercase tracking-hud text-ink/30 md:flex">
                  <span className="tabular-nums">t = 0</span>
                  <span className="tabular-nums">t &lt; 1 s</span>
                </div>
              </nav>
            </>
          )}
        </Frame>
      </div>
    </ScrollSection>
  );
}
