'use client';

import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import {
  bodyL,
  displayL,
  displayM,
  Eyebrow,
  Frame,
  HudLabel,
  LiveDot,
} from '@/components/ui/primitives';
import {
  HardwarePart,
  scrollState,
  setHoveredPart,
  setUISection,
  subscribeUI,
} from '@/lib/scrollStore';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const SUBSYSTEMS: {
  id: Exclude<HardwarePart, null>;
  num: string;
  role: string;
  title: string;
  desc: string;
}[] = [
  {
    id: 'mics',
    num: '01',
    role: 'Sense',
    title: 'INMP441 microphones',
    desc: 'Digital MEMS microphones placed around the cap listen in every direction at once.',
  },
  {
    id: 'mcu',
    num: '02',
    role: 'Think',
    title: 'On-device TinyML',
    desc: 'A small processor on the cap decides what matters and where it came from — locally.',
  },
  {
    id: 'band',
    num: '03',
    role: 'Tell',
    title: 'Haptic wristband',
    desc: 'Vibration on the matching side of the wrist. Direction, without a screen.',
  },
];

const REVISIONS = ['01', '02', '03', '04', '05'];

export function EngineeringSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const explodeStageRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState<HardwarePart>(null);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    setReduced(scrollState.reducedMotion);
    return subscribeUI((ui) => setHovered(ui.hoveredPart));
  }, []);

  useGSAP(
    () => {
      if (!sectionRef.current) return;

      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top center',
        end: 'bottom center',
        onEnter: () => setUISection(4),
        onEnterBack: () => setUISection(4),
      });

      if (scrollState.reducedMotion) {
        scrollState.engProgress = 0.85;
        return;
      }

      if (explodeStageRef.current) {
        ScrollTrigger.create({
          trigger: explodeStageRef.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
          onUpdate: (self) => {
            scrollState.engProgress = self.progress;
          },
        });
      }

      gsap.from('.eng-card-reveal', {
        y: 30,
        opacity: 0,
        duration: 0.9,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.eng-gallery',
          start: 'top 82%',
          once: true,
        },
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      id="engineering"
      aria-labelledby="engineering-heading"
      className="relative z-10 border-t border-ink/[0.08]"
    >
      {/* Part A: Exploded 3D Anatomy Interactive Stage */}
      <div
        ref={explodeStageRef}
        className={`relative ${reduced ? 'py-24' : 'h-[240vh]'}`}
      >
        <div
          className={`${
            reduced ? 'relative' : 'sticky top-0 h-[100svh]'
          } flex flex-col justify-end pb-5 pt-20 md:justify-center md:pb-6 md:pt-20`}
        >
          <Frame>
            <div className="max-w-[460px]">
              <div className="border border-ink/[0.10] bg-canvas/85 px-4 py-3 backdrop-blur-md md:border-0 md:bg-transparent md:p-0 md:backdrop-blur-none">
                <Eyebrow index="05" label="Engineering" className="mb-3" />
                <h2 id="engineering-heading" className={displayM}>
                  Three parts.
                  <span className="block text-ink/35">One quiet system.</span>
                </h2>
                <p className="mt-2.5 text-[14px] leading-relaxed text-ink/55 md:text-[15px]">
                  Hover a subsystem to isolate its geometry inside the exploded hardware stack.
                </p>
              </div>

              <div className="mt-4 divide-y divide-ink/[0.08] border border-ink/[0.12] bg-canvas/85 backdrop-blur-md">
                {SUBSYSTEMS.map((sub) => {
                  const isActive = hovered === sub.id;
                  return (
                    <div
                      key={sub.id}
                      onMouseEnter={() => setHoveredPart(sub.id)}
                      onMouseLeave={() => setHoveredPart(null)}
                      onFocus={() => setHoveredPart(sub.id)}
                      onBlur={() => setHoveredPart(null)}
                      tabIndex={0}
                      className={`cursor-default p-4 transition-colors duration-300 md:p-5 ${
                        isActive ? 'bg-raised/90' : 'hover:bg-raised/50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`font-mono text-[10.5px] tabular-nums ${
                            isActive ? 'text-accent' : 'text-ink/40'
                          }`}
                        >
                          {sub.num}
                        </span>
                        <span className="flex items-center gap-2">
                          <HudLabel>{sub.role}</HudLabel>
                          <LiveDot active={isActive} />
                        </span>
                      </div>
                      <h3 className="mt-1.5 font-display text-[17px] font-medium tracking-[-0.02em] text-ink md:text-[18px]">
                        {sub.title}
                      </h3>
                      <p className="mt-1.5 hidden text-[13.5px] leading-relaxed text-ink/55 md:block">
                        {sub.desc}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </Frame>
        </div>
      </div>

      {/* Part B: Real Latest Hardware Studio Showcase & Verified Track Record */}
      <div className="border-t border-ink/[0.08] bg-canvas/88 py-24 backdrop-blur-md md:py-36">
        <Frame>
          <header className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
            <h3 className={`lg:col-span-8 ${displayL}`}>
              Five iterations.
              <span className="block text-ink/35">Built in Dhaka.</span>
            </h3>
            <p className={`lg:col-span-4 ${bodyL}`}>
              Every revision was built, worn and tested before the next. The current hardware pairs
              INMP441 microphones with on-device TinyML.
            </p>
          </header>

          {/* Primary Product Images Studio Plates (framed studio prints on white) */}
          <div className="eng-gallery mt-16 grid grid-cols-1 gap-8 lg:grid-cols-2">
            <figure className="eng-card-reveal group">
              <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-[2px] bg-white p-8 md:p-12">
                <picture className="w-full max-w-[500px] transition-transform duration-[1100ms] ease-quiet group-hover:scale-[1.03]">
                  <source srcSet="/assets/product/cochlea-cap.webp" type="image/webp" />
                  <img
                    src="/assets/product/cochlea-cap.png"
                    alt="Cochlea Cap latest hardware: matte black cap with mounted INMP441 digital MEMS microphone modules and side microcontroller enclosure."
                    width={1400}
                    height={1045}
                    loading="lazy"
                    className="h-auto w-full object-contain"
                  />
                </picture>
              </div>
              <figcaption className="mt-5 flex items-baseline justify-between gap-4 border-t border-ink/[0.08] pt-4">
                <div>
                  <HudLabel>Rev 05 · Sensing unit</HudLabel>
                  <p className="mt-1.5 font-display text-[17px] font-medium tracking-[-0.02em] text-ink">
                    Cochlea Cap
                  </p>
                </div>
                <HudLabel className="hidden sm:inline">INMP441 + TinyML</HudLabel>
              </figcaption>
            </figure>

            <figure className="eng-card-reveal group">
              <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-[2px] bg-white p-8 md:p-12">
                <picture className="w-full max-w-[460px] transition-transform duration-[1100ms] ease-quiet group-hover:scale-[1.03]">
                  <source srcSet="/assets/product/haptic-band.webp" type="image/webp" />
                  <img
                    src="/assets/product/haptic-band.png"
                    alt="Cochlea Cap haptic wristband: adjustable black band with Cochlea Cap emblem and compact tactile controller enclosure."
                    width={1400}
                    height={1352}
                    loading="lazy"
                    className="h-auto w-full object-contain"
                  />
                </picture>
              </div>
              <figcaption className="mt-5 flex items-baseline justify-between gap-4 border-t border-ink/[0.08] pt-4">
                <div>
                  <HudLabel>Rev 05 · Output unit</HudLabel>
                  <p className="mt-1.5 font-display text-[17px] font-medium tracking-[-0.02em] text-ink">
                    Haptic wristband
                  </p>
                </div>
                <HudLabel className="hidden sm:inline">Directional vibration</HudLabel>
              </figcaption>
            </figure>
          </div>

          {/* 5-Iteration Timeline Rail */}
          <div className="eng-card-reveal mt-20">
            <div className="flex items-baseline justify-between">
              <HudLabel>Hardware revisions</HudLabel>
              <HudLabel className="text-ink/60">Current · Rev 05</HudLabel>
            </div>
            <ol className="mt-5 grid grid-cols-5">
              {REVISIONS.map((rev, idx) => {
                const current = idx === REVISIONS.length - 1;
                return (
                  <li
                    key={rev}
                    className={`border-t pt-4 ${current ? 'border-ink' : 'border-ink/[0.14]'}`}
                  >
                    <span
                      className={`font-mono text-[11px] tabular-nums ${
                        current ? 'text-ink' : 'text-ink/35'
                      }`}
                    >
                      REV {rev}
                    </span>
                    {current && (
                      <span className="mt-2 hidden font-mono text-[10.5px] uppercase tracking-hud text-ink/55 sm:block">
                        INMP441 + TinyML
                      </span>
                    )}
                  </li>
                );
              })}
            </ol>
          </div>

          {/* 4 Verified Track Record Metrics */}
          <dl className="eng-card-reveal mt-16 grid grid-cols-2 border-t border-ink/[0.12] md:grid-cols-4">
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
                <dd className="mt-4 font-display text-[clamp(2.2rem,4vw,3.6rem)] font-medium leading-none tracking-tightest text-ink tabular-nums">
                  {m.value}
                </dd>
              </div>
            ))}
          </dl>
        </Frame>
      </div>
    </section>
  );
}
