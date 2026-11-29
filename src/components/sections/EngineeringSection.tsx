'use client';

import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ScrollSection } from '@/components/layout/ScrollSection';
import { ProductPlateSlot } from '@/components/layout/ContentSlot';
import { useSmoothScroll } from '@/components/SmoothScrollProvider';
import { bodyL, displayL, displayM, Eyebrow, Frame, HudLabel, LiveDot } from '@/components/ui/primitives';
import { PRODUCT_ASSETS } from '@/config/assets';
import { SECTION_BY_ID } from '@/config/sections';
import {
  HardwarePart,
  setHoveredPart,
  setLockedPart,
  setSectionProgress,
  subscribeUI,
  toggleLockedPart,
} from '@/lib/scrollStore';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const SUBSYSTEMS: {
  id: Exclude<HardwarePart, null>;
  num: string;
  role: string;
  title: string;
  body: string;
}[] = [
  {
    id: 'mics',
    num: '01',
    role: 'Sense',
    title: 'INMP441 microphones',
    body: 'Digital MEMS microphones placed around the cap listen in every direction at once.',
  },
  {
    id: 'mcu',
    num: '02',
    role: 'Think',
    title: 'On-device TinyML',
    body: 'A small processor on the cap decides what matters and where it came from — locally.',
  },
  {
    id: 'band',
    num: '03',
    role: 'Tell',
    title: 'Haptic wristband',
    body: 'Vibration on the matching side of the wrist. Direction, without a screen.',
  },
];

const REVISIONS = ['01', '02', '03', '04', '05'];

export interface EngineeringSectionProps {
  subsystemsSlot?: React.ReactNode;
  gallerySlot?: React.ReactNode;
  iterationsSlot?: React.ReactNode;
  metricsSlot?: React.ReactNode;
}

export function EngineeringSection({
  subsystemsSlot,
  gallerySlot,
  iterationsSlot,
  metricsSlot,
}: EngineeringSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState<HardwarePart>(null);
  const [locked, setLocked] = useState<HardwarePart>(null);
  const { reducedMotion } = useSmoothScroll();
  const meta = SECTION_BY_ID.engineering;

  useEffect(
    () =>
      subscribeUI((ui) => {
        setHovered(ui.hoveredPart);
        setLocked(ui.lockedPart);
      }),
    []
  );

  useGSAP(
    () => {
      if (!sectionRef.current) return;
      if (reducedMotion) {
        setSectionProgress(4, 0.85);
        return;
      }

      if (stageRef.current) {
        ScrollTrigger.create({
          trigger: stageRef.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
          onUpdate: (self) => setSectionProgress(4, self.progress),
        });
      }

      gsap.from('.eng-reveal', {
        y: 32,
        opacity: 0,
        duration: 1.3,
        stagger: 0.1,
        ease: 'expo.out',
        scrollTrigger: { trigger: '.eng-showcase', start: 'top 75%', once: true },
      });
    },
    { scope: sectionRef, dependencies: [reducedMotion], revertOnUpdate: true }
  );

  return (
    <ScrollSection
      ref={sectionRef}
      sectionId="engineering"
      ariaLabelledBy="engineering-heading"
      trackProgress={false}
      className="relative z-10"
    >
      {/* Part A — exploded hardware stage (3D does the talking) */}
      <div ref={stageRef} className={`relative ${reducedMotion ? 'py-32' : 'h-[260vh]'}`}>
        <div
          className={`${
            reducedMotion ? 'relative' : 'sticky top-0 h-[100svh]'
          } flex flex-col justify-end pb-8 pt-24 md:justify-center md:pb-10`}
        >
          {!reducedMotion && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-canvas via-canvas/90 to-transparent md:hidden"
            />
          )}
          <Frame className="relative">
            <div className="max-w-[440px]">
              <div className="flex items-center justify-between">
                <Eyebrow index={meta.num} label="Engineering" />
                {locked && (
                  <button
                    type="button"
                    onClick={() => setLockedPart(null)}
                    className="font-mono text-[10.5px] uppercase tracking-hud text-ink/50 hover:text-ink"
                  >
                    Reset view
                  </button>
                )}
              </div>
              <h2 id="engineering-heading" className={`mt-6 md:mt-8 ${displayM}`}>
                Three parts.
                <span className="block text-ink/35">One quiet system.</span>
              </h2>

              {subsystemsSlot ?? (
                <ul className="mt-8 border-t border-ink/[0.12] md:mt-12">
                  {SUBSYSTEMS.map((s) => {
                    const isLocked = locked === s.id;
                    const isActive = isLocked || hovered === s.id;
                    return (
                      <li key={s.id} className="border-b border-ink/[0.08]">
                        <button
                          type="button"
                          aria-pressed={isLocked}
                          onClick={() => toggleLockedPart(s.id)}
                          onMouseEnter={() => setHoveredPart(s.id)}
                          onMouseLeave={() => setHoveredPart(null)}
                          onFocus={() => setHoveredPart(s.id)}
                          onBlur={() => setHoveredPart(null)}
                          className="group flex w-full items-start gap-5 py-4 text-left md:py-5"
                        >
                          <span
                            className={`mt-1 font-mono text-[10.5px] tabular-nums transition-colors duration-500 ${
                              isActive ? 'text-ink' : 'text-ink/30'
                            }`}
                          >
                            {s.num}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="flex items-center justify-between gap-3">
                              <span
                                className={`font-display text-[18px] font-medium tracking-[-0.02em] transition-colors duration-500 md:text-[20px] ${
                                  isActive ? 'text-ink' : 'text-ink/60 group-hover:text-ink/85'
                                }`}
                              >
                                {s.title}
                              </span>
                              <span className="flex items-center gap-2">
                                <HudLabel>{s.role}</HudLabel>
                                <LiveDot active={isLocked} />
                              </span>
                            </span>
                            <span
                              className={`mt-2 hidden text-[14px] leading-relaxed transition-colors duration-500 md:block ${
                                isActive ? 'text-ink/60' : 'text-ink/35'
                              }`}
                            >
                              {s.body}
                            </span>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
              <p className="mt-5 font-mono text-[10.5px] uppercase tracking-hud text-ink/30">
                Tap a part to focus the camera
              </p>
            </div>
          </Frame>
        </div>
      </div>

      {/* Part B — the real hardware, iterations, record */}
      <div className="eng-showcase relative bg-canvas py-32 md:py-48">
        <Frame>
          <header className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
            <h3 className={`eng-reveal lg:col-span-8 ${displayL}`}>
              Five iterations.
              <span className="block text-ink/35">Built in Dhaka.</span>
            </h3>
            <p className={`eng-reveal lg:col-span-4 ${bodyL}`}>
              Every revision was built, worn and tested before the next. The current hardware pairs
              INMP441 microphones with on-device TinyML.
            </p>
          </header>

          {gallerySlot ?? (
            <div className="mt-20 grid grid-cols-1 gap-10 md:mt-28 lg:grid-cols-2 lg:gap-8">
              <ProductPlateSlot
                asset={PRODUCT_ASSETS.cochleaCap}
                eyebrow="Rev 05 · Sensing unit"
                title="Cochlea Cap"
                tag="INMP441 + TinyML"
                className="eng-reveal"
              />
              <ProductPlateSlot
                asset={PRODUCT_ASSETS.hapticBand}
                eyebrow="Rev 05 · Output unit"
                title="Haptic wristband"
                tag="Directional vibration"
                maxWidthClass="max-w-[460px]"
                className="eng-reveal"
              />
            </div>
          )}

          {iterationsSlot ?? (
            <div className="eng-reveal mt-24 md:mt-32">
              <div className="flex items-baseline justify-between">
                <HudLabel>Hardware revisions</HudLabel>
                <HudLabel className="text-ink/60">Current · Rev 05</HudLabel>
              </div>
              <ol className="mt-5 grid grid-cols-5">
                {REVISIONS.map((r, i) => {
                  const current = i === REVISIONS.length - 1;
                  return (
                    <li key={r} className={`border-t pt-4 ${current ? 'border-ink' : 'border-ink/[0.14]'}`}>
                      <span
                        className={`font-mono text-[11px] tabular-nums ${current ? 'text-ink' : 'text-ink/30'}`}
                      >
                        REV {r}
                      </span>
                      {current && (
                        <span className="mt-2 hidden font-mono text-[10.5px] uppercase tracking-hud text-ink/50 sm:block">
                          INMP441 + TinyML
                        </span>
                      )}
                    </li>
                  );
                })}
              </ol>
            </div>
          )}

          {metricsSlot ?? (
            <dl className="eng-reveal mt-20 grid grid-cols-2 border-t border-ink/[0.12] md:mt-28 md:grid-cols-4">
              {[
                { label: 'Hardware iterations', value: '5' },
                { label: 'Awards', value: '10' },
                { label: 'Engineered in', value: 'Dhaka' },
                { label: 'Surgery required', value: 'None' },
              ].map((m, i) => (
                <div
                  key={m.label}
                  className={`py-8 md:py-10 ${i % 2 === 1 ? 'border-l border-ink/[0.08] pl-6 md:pl-10' : ''} ${
                    i === 2 ? 'border-t border-ink/[0.08] md:border-l md:border-t-0 md:pl-10' : ''
                  } ${i === 3 ? 'border-t border-ink/[0.08] md:border-t-0' : ''}`}
                >
                  <dt>
                    <HudLabel>{m.label}</HudLabel>
                  </dt>
                  <dd className="mt-5 font-display text-[clamp(2.4rem,4.4vw,4rem)] font-medium leading-none tracking-tightest text-ink tabular-nums">
                    {m.value}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </Frame>
      </div>
    </ScrollSection>
  );
}
