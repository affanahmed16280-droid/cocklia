'use client';

import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import {
  bodyL,
  displayL,
  displayM,
  Frame,
  HudLabel,
  LiveDot,
  SectionLabel,
} from '@/components/ui/primitives';
import {
  HardwarePart,
  scrollState,
  setHoveredPart,
  setSelectedPart,
  setUIEngPart,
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
    title: 'INMP441 MEMS microphones',
    desc: 'Four digital MEMS microphones placed around the cap monitor ambient sound across 360°.',
  },
  {
    id: 'mcu',
    num: '02',
    role: 'Compute',
    title: 'On-device TinyML',
    desc: 'Local inference compares acoustic arrival across capsules and isolates direction on the cap.',
  },
  {
    id: 'band',
    num: '03',
    role: 'Respond',
    title: 'Haptic wristband',
    desc: 'Directional vibration actuators alert the matching side of the wrist without a screen.',
  },
];

const REVISIONS = ['01', '02', '03', '04', '05'];

export function EngineeringSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const explodeStageRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState<HardwarePart>(null);
  const [selected, setSelected] = useState<HardwarePart>(null);
  const [scrollPart, setScrollPart] = useState<HardwarePart>('mics');
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    setReduced(scrollState.reducedMotion);
    return subscribeUI((ui) => {
      setHovered(ui.hoveredPart);
      setSelected(ui.selectedPart);
      setScrollPart(ui.engPart);
    });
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
        scrollState.engProgress = 0.25;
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
            const part: HardwarePart =
              self.progress < 0.33 ? 'mics' : self.progress < 0.66 ? 'mcu' : 'band';
            setUIEngPart(part);
          },
        });
      }

      gsap.from('.eng-card-reveal', {
        y: 28,
        opacity: 0,
        duration: 0.85,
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

  const activePart = hovered ?? selected ?? scrollPart;

  return (
    <section
      ref={sectionRef}
      id="engineering"
      aria-labelledby="engineering-heading"
      className="relative z-10 border-t border-ink/10"
    >
      {/* Part A: Macro Hardware Anatomy Stage */}
      <div ref={explodeStageRef} className={`relative ${reduced ? 'py-24' : 'h-[280vh]'}`}>
        <div
          className={`${
            reduced ? 'relative' : 'sticky top-0 h-[100svh]'
          } flex flex-col justify-end pb-6 pt-16 md:justify-center md:pb-8 md:pt-20`}
        >
          <Frame>
            <div className="max-w-[440px]">
              <div className="bg-gradient-to-b from-canvas/95 via-canvas/75 to-transparent pb-3 pt-1 md:bg-none md:p-0">
                <SectionLabel className="mb-2 md:mb-3">Engineering</SectionLabel>
                <h2 id="engineering-heading" className={displayM}>
                  Three subsystems working as one.
                </h2>
                <p className="mt-2 text-[13.5px] leading-relaxed text-ink/65 md:mt-2.5 md:text-[15px]">
                  Select or hover a subsystem to lock its macro hardware view.
                </p>
              </div>

              <div className="mt-3 divide-y divide-ink/10 border border-ink/15 bg-canvas md:mt-4">
                {SUBSYSTEMS.map((sub) => {
                  const isPinned = selected === sub.id;
                  const isActive = activePart === sub.id;
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      onMouseEnter={() => setHoveredPart(sub.id)}
                      onMouseLeave={() => setHoveredPart(null)}
                      onFocus={() => setHoveredPart(sub.id)}
                      onBlur={() => setHoveredPart(null)}
                      onClick={() => {
                        setUISection(4);
                        setSelectedPart(isPinned ? null : sub.id);
                      }}
                      aria-pressed={isPinned}
                      className={`block w-full border-l-2 p-4 text-left transition-colors duration-300 md:p-5 ${
                        isPinned
                          ? 'border-l-accent bg-raised'
                          : isActive
                            ? 'border-l-ink/40 bg-raised'
                            : 'border-l-transparent hover:bg-raised/60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`font-mono text-[11px] tabular-nums ${
                            isActive ? 'text-accent' : 'text-ink/45'
                          }`}
                        >
                          {sub.num}
                        </span>
                        <span className="flex items-center gap-2">
                          <HudLabel>{isPinned ? `${sub.role} · locked` : sub.role}</HudLabel>
                          <LiveDot active={isActive} />
                        </span>
                      </div>
                      <h3 className="mt-1.5 font-display text-[16.5px] font-medium tracking-[-0.02em] text-pure md:text-[18px]">
                        {sub.title}
                      </h3>
                      <p className="mt-1.5 hidden text-[13.5px] leading-relaxed text-ink/65 md:block">
                        {sub.desc}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </Frame>
        </div>
      </div>

      {/* Part B: Five Hardware Iterations & Studio Specimen Plates */}
      <div className="border-t border-ink/10 bg-canvas py-24 md:py-36">
        <Frame>
          <header className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <SectionLabel className="mb-5">Hardware progression</SectionLabel>
              <h3 className={displayL}>
                Five hardware iterations. Engineered and tested in Dhaka.
              </h3>
            </div>
            <p className={`lg:col-span-5 ${bodyL}`}>
              Each revision was built, worn, and refined in field conditions before moving forward.
              The current system pairs INMP441 MEMS microphones with on-device TinyML.
            </p>
          </header>

          {/* Real Product Photography on #F5F4F0 Matte Studio Plates */}
          <div className="eng-gallery mt-14 grid grid-cols-1 gap-8 lg:grid-cols-2">
            <figure className="eng-card-reveal group">
              <div
                className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-[2px] border border-ink/15 bg-ink p-8 md:p-12"
                style={{ isolation: 'isolate' }}
              >
                <picture className="w-full max-w-[500px] transition-transform duration-[1100ms] ease-quiet group-hover:scale-[1.03]">
                  <source srcSet="/assets/product/cochlea-cap.webp" type="image/webp" />
                  <img
                    src="/assets/product/cochlea-cap.png"
                    alt="Cochlea Cap fifth hardware revision: black cotton-twill cap with mounted INMP441 digital MEMS microphone modules and side TinyML enclosure."
                    width={1400}
                    height={1045}
                    loading="lazy"
                    className="h-auto w-full object-contain mix-blend-multiply"
                  />
                </picture>
              </div>
              <figcaption className="mt-5 flex items-baseline justify-between gap-4 border-t border-ink/10 pt-4">
                <div>
                  <HudLabel>Rev 05 sensing unit</HudLabel>
                  <p className="mt-1.5 font-display text-[18px] font-medium tracking-[-0.02em] text-pure">
                    Cochlea Cap
                  </p>
                </div>
                <HudLabel className="hidden sm:inline">INMP441 + TinyML</HudLabel>
              </figcaption>
            </figure>

            <figure className="eng-card-reveal group">
              <div
                className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-[2px] border border-ink/15 bg-ink p-8 md:p-12"
                style={{ isolation: 'isolate' }}
              >
                <picture className="w-full max-w-[460px] transition-transform duration-[1100ms] ease-quiet group-hover:scale-[1.03]">
                  <source srcSet="/assets/product/haptic-band.webp" type="image/webp" />
                  <img
                    src="/assets/product/haptic-band.png"
                    alt="Cochlea Cap haptic wristband: adjustable black strap with Cochlea Cap emblem and compact tactile controller pod."
                    width={1400}
                    height={1352}
                    loading="lazy"
                    className="h-auto w-full object-contain mix-blend-multiply"
                  />
                </picture>
              </div>
              <figcaption className="mt-5 flex items-baseline justify-between gap-4 border-t border-ink/10 pt-4">
                <div>
                  <HudLabel>Rev 05 output unit</HudLabel>
                  <p className="mt-1.5 font-display text-[18px] font-medium tracking-[-0.02em] text-pure">
                    Haptic wristband
                  </p>
                </div>
                <HudLabel className="hidden sm:inline">Directional vibration</HudLabel>
              </figcaption>
            </figure>
          </div>

          {/* 5-Iteration Timeline Rail */}
          <div className="eng-card-reveal mt-16">
            <div className="flex items-baseline justify-between">
              <HudLabel>Hardware iterations</HudLabel>
              <HudLabel className="text-ink/75">Current · Rev 05</HudLabel>
            </div>
            <ol className="mt-4 grid grid-cols-5">
              {REVISIONS.map((rev, idx) => {
                const current = idx === REVISIONS.length - 1;
                return (
                  <li
                    key={rev}
                    className={`border-t pt-4 ${current ? 'border-pure' : 'border-ink/15'}`}
                  >
                    <span
                      className={`font-mono text-[11px] tabular-nums ${
                        current ? 'text-pure' : 'text-ink/40'
                      }`}
                    >
                      REV {rev}
                    </span>
                    {current && (
                      <span className="mt-2 hidden font-mono text-[11px] text-ink/70 sm:block">
                        INMP441 + TinyML
                      </span>
                    )}
                  </li>
                );
              })}
            </ol>
          </div>

          {/* 4 Verified Track Record Metrics */}
          <dl className="eng-card-reveal mt-14 grid grid-cols-2 gap-px border border-ink/10 bg-ink/10 md:grid-cols-4">
            <div className="bg-raised p-7 md:p-9">
              <dt>
                <HudLabel>Hardware iterations</HudLabel>
              </dt>
              <dd className="mt-4 font-display text-[clamp(2.2rem,4vw,3.5rem)] font-medium leading-none tracking-tightest text-pure tabular-nums">
                5
              </dd>
            </div>

            <div className="bg-raised p-7 md:p-9">
              <dt>
                <HudLabel>Recognition</HudLabel>
              </dt>
              <dd className="mt-4">
                <span className="font-display text-[clamp(2.2rem,4vw,3.5rem)] font-medium leading-none tracking-tightest text-pure tabular-nums">
                  10
                </span>
                <p className="mt-2 text-[13px] text-ink/60">
                  Awards across 13 competitions
                </p>
              </dd>
            </div>

            <div className="bg-raised p-7 md:p-9">
              <dt>
                <HudLabel>Origin</HudLabel>
              </dt>
              <dd className="mt-4">
                <span className="font-display text-[clamp(2.2rem,4vw,3.5rem)] font-medium leading-none tracking-tightest text-pure">
                  Dhaka
                </span>
                <p className="mt-2 text-[13px] text-ink/60">
                  Engineered and field-tested
                </p>
              </dd>
            </div>

            <div className="bg-raised p-7 md:p-9">
              <dt>
                <HudLabel>Invasive surgery</HudLabel>
              </dt>
              <dd className="mt-4 font-display text-[clamp(2.2rem,4vw,3.5rem)] font-medium leading-none tracking-tightest text-pure">
                None
              </dd>
            </div>
          </dl>
        </Frame>
      </div>
    </section>
  );
}
