'use client';

import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { CinemaVideo } from '@/components/CinemaVideo';
import {
  bodyL,
  bodyM,
  displayL,
  displayM,
  Frame,
  HudLabel,
  LiveDot,
  SectionLabel,
} from '@/components/ui/primitives';
import { scrollState, setUISection } from '@/lib/scrollStore';

gsap.registerPlugin(ScrollTrigger, Flip, useGSAP);

type SubsystemId = 'mics' | 'mcu' | 'band';

const SUBSYSTEMS: {
  id: SubsystemId;
  num: string;
  role: string;
  title: string;
  desc: string;
  video: {
    src: string;
    poster: string;
    alt: string;
    objectPosition: string;
    telemetry: string;
  };
}[] = [
  {
    id: 'mics',
    num: '01',
    role: 'Sense',
    title: 'Four INMP441 MEMS microphones around the cap',
    desc: 'Flush-mounted digital MEMS capsules capture 360° street acoustics continuously, waking hazard inference only when levels cross 95 dB.',
    video: {
      src: '/assets/video/mems-closeup.mp4',
      poster: '/assets/video/mems-poster.webp',
      alt: 'Macro view of INMP441 MEMS microphone breakout PCB mounted along the cap crown',
      objectPosition: '50% 50%',
      telemetry: 'INMP441 · I2S digital array',
    },
  },
  {
    id: 'mcu',
    num: '02',
    role: 'Compute',
    title: 'On-device TinyML for direction isolation',
    desc: 'Microsecond arrival timing across capsules runs inside the matte side enclosure — isolating left, right, front, or behind locally without cloud round-trips.',
    video: {
      src: '/assets/video/mems-closeup.mp4',
      poster: '/assets/video/mems-poster.webp',
      alt: 'Close-up of the side temple TinyML enclosure and braided interconnect on Cochlea Cap',
      objectPosition: '84% 54%',
      telemetry: 'ESP32 · On-device TinyML <1s',
    },
  },
  {
    id: 'band',
    num: '03',
    role: 'Respond',
    title: 'Haptic wristband with directional vibration',
    desc: 'BLE relays the isolated quadrant to a matte black wristband whose tactile actuators pulse unmistakably on the direction needing attention.',
    video: {
      src: '/assets/video/wristband-closeup.mp4',
      poster: '/assets/video/wristband-poster.webp',
      alt: 'Close-up of the companion Cochlea Cap haptic wristband actuator housing',
      objectPosition: '58% 55%',
      telemetry: 'BLE haptic band · Zero screen needed',
    },
  },
];

const REVISIONS = [
  { rev: '01', note: 'Breadboard mic prototype' },
  { rev: '02', note: 'Dual-sensor enclosure' },
  { rev: '03', note: 'Wristband haptic link' },
  { rev: '04', note: 'Field durability shell' },
  { rev: '05', note: 'INMP441 + TinyML' },
];

export function EngineeringSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const subListRef = useRef<HTMLDivElement>(null);
  const activeBarRef = useRef<HTMLSpanElement>(null);
  const videoMaskRef = useRef<HTMLDivElement>(null);
  const lastBucketRef = useRef(-1);

  const [selectedId, setSelectedId] = useState<SubsystemId | null>(null);
  const [hoveredId, setHoveredId] = useState<SubsystemId | null>(null);
  const [scrollId, setScrollId] = useState<SubsystemId>('mics');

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

      if (scrollState.reducedMotion) return;

      gsap.from('.eng-card-reveal', {
        y: 26,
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

      ScrollTrigger.create({
        trigger: '.eng-subsystems',
        start: 'top 35%',
        end: 'bottom 65%',
        onUpdate: (self) => {
          const bucket = Math.min(2, Math.floor(self.progress * 3));
          if (bucket !== lastBucketRef.current) {
            lastBucketRef.current = bucket;
            setScrollId(SUBSYSTEMS[bucket]?.id ?? 'mics');
          }
        },
      });

      gsap.fromTo(
        '.eng-video-scale',
        { scale: 1.07 },
        {
          scale: 1.0,
          ease: 'none',
          scrollTrigger: {
            trigger: '.eng-gallery',
            start: 'top 85%',
            end: 'bottom 45%',
            scrub: 0.4,
          },
        }
      );

      gsap.fromTo(
        '.eng-rev-bar',
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: '.eng-timeline',
            start: 'top 85%',
            end: 'top 45%',
            scrub: 0.4,
          },
        }
      );
    },
    { scope: sectionRef }
  );

  const activeId = hoveredId ?? selectedId ?? scrollId;
  const activeSub = SUBSYSTEMS.find((s) => s.id === activeId) ?? SUBSYSTEMS[0];

  // Smooth GSAP Flip active indicator rail across Sense / Compute / Respond
  useEffect(() => {
    const bar = activeBarRef.current;
    const list = subListRef.current;
    if (!bar || !list) return;
    const target = list.querySelector<HTMLElement>(`[data-sub="${activeId}"]`);
    if (target && bar.parentElement !== target) {
      if (!scrollState.reducedMotion) {
        const state = Flip.getState(bar);
        target.prepend(bar);
        Flip.from(state, { duration: 0.36, ease: 'power3.out' });
      } else {
        target.prepend(bar);
      }
    }
  }, [activeId]);

  useGSAP(
    () => {
      if (!videoMaskRef.current || scrollState.reducedMotion) return;
      gsap.fromTo(
        videoMaskRef.current,
        { clipPath: 'inset(0 0 10% 0)' },
        { clipPath: 'inset(0 0 0% 0)', duration: 0.38, ease: 'power3.out' }
      );
    },
    { dependencies: [activeSub.video.src, activeSub.video.objectPosition] }
  );

  return (
    <section
      ref={sectionRef}
      id="engineering"
      aria-labelledby="engineering-heading"
      className="relative z-10 border-t border-ink/10 bg-canvas"
    >
      {/* Part A: Three Subsystems + Interactive Macro Video Stage */}
      <div className="eng-subsystems py-24 md:py-36">
        <Frame>
          <header className="max-w-[680px]">
            <SectionLabel className="mb-4">Engineering</SectionLabel>
            <h2 id="engineering-heading" className={displayM}>
              Three subsystems working as one.
            </h2>
            <p className={`mt-4 max-w-[54ch] ${bodyL}`}>
              Select or hover any layer — Sense, Compute, Respond — to inspect its physical
              hardware module.
            </p>
          </header>

          <div className="mt-12 grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
            <div
              ref={subListRef}
              className="divide-y divide-ink/10 border border-ink/15 bg-canvas lg:col-span-5"
            >
              {SUBSYSTEMS.map((sub) => {
                const isPinned = selectedId === sub.id;
                const isActive = activeId === sub.id;
                return (
                  <button
                    key={sub.id}
                    type="button"
                    data-sub={sub.id}
                    onMouseEnter={() => setHoveredId(sub.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    onFocus={() => setHoveredId(sub.id)}
                    onBlur={() => setHoveredId(null)}
                    onClick={() => setSelectedId(isPinned ? null : sub.id)}
                    aria-pressed={isPinned}
                    className={`relative block w-full p-5 pl-6 text-left transition-colors duration-300 md:p-6 md:pl-7 ${
                      isActive ? 'bg-raised' : 'hover:bg-raised/60'
                    }`}
                  >
                    {sub.id === activeId && (
                      <span
                        ref={activeBarRef}
                        aria-hidden="true"
                        className="absolute inset-y-0 left-0 w-[2.5px] bg-accent"
                      />
                    )}
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-mono text-[11px] tabular-nums ${
                          isActive ? 'text-accent' : 'text-ink/65'
                        }`}
                      >
                        {sub.num}
                      </span>
                      <span className="flex items-center gap-2">
                        <HudLabel>{isPinned ? `${sub.role} · locked` : sub.role}</HudLabel>
                        <LiveDot active={isActive} />
                      </span>
                    </div>
                    <h3 className="mt-2 font-display text-[17.5px] font-medium tracking-[-0.02em] text-pure md:text-[19px]">
                      {sub.title}
                    </h3>
                    <p className={`mt-2 ${bodyM}`}>{sub.desc}</p>
                  </button>
                );
              })}
            </div>

            <div className="lg:sticky lg:top-24 lg:col-span-7">
              <figure className="overflow-hidden border border-ink/10 bg-raised">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/10 px-5 py-3.5">
                  <div className="flex items-center gap-2.5">
                    <LiveDot active />
                    <span className="font-mono text-[11px] text-ink/85 tabular-nums">
                      SUBSYSTEM {activeSub.num} · {activeSub.role.toUpperCase()}
                    </span>
                  </div>
                  <span className="font-mono text-[11px] text-accent">
                    {activeSub.video.telemetry}
                  </span>
                </div>

                <div ref={videoMaskRef} className="overflow-hidden">
                  <CinemaVideo
                    src={activeSub.video.src}
                    poster={activeSub.video.poster}
                    sizes="(max-width: 1024px) 100vw, 58vw"
                    alt={activeSub.video.alt}
                    objectPosition={activeSub.video.objectPosition}
                    className="aspect-video w-full"
                  />
                </div>
              </figure>
            </div>
          </div>
        </Frame>
      </div>

      {/* Part B: Five Hardware Iterations & Video Specimen Showcase */}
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
              The current Rev 05 platform pairs INMP441 MEMS microphones with on-device TinyML.
            </p>
          </header>

          {/* Dual Hardware Video Specimens */}
          <div className="eng-gallery mt-14 grid grid-cols-1 gap-8 lg:grid-cols-2">
            <figure className="eng-card-reveal">
              <div className="overflow-hidden border border-ink/15 bg-raised">
                <div className="eng-video-scale origin-center will-change-transform">
                  <CinemaVideo
                    src="/assets/video/mems-closeup.mp4"
                    poster="/assets/video/mems-poster.webp"
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    alt="Cochlea Cap fifth hardware revision: black cotton-twill cap with mounted INMP441 digital MEMS microphone modules and side TinyML enclosure."
                    className="aspect-[16/10] w-full"
                  />
                </div>
              </div>
              <figcaption className="mt-5 flex items-baseline justify-between gap-4 border-t border-ink/10 pt-4">
                <div>
                  <HudLabel>Rev 05 sensing unit</HudLabel>
                  <p className="mt-1.5 font-display text-[18px] font-medium tracking-[-0.02em] text-pure">
                    Cochlea Cap
                  </p>
                </div>
                <HudLabel className="hidden text-accent sm:inline">INMP441 + TinyML</HudLabel>
              </figcaption>
            </figure>

            <figure className="eng-card-reveal">
              <div className="overflow-hidden border border-ink/15 bg-raised">
                <div className="eng-video-scale origin-center will-change-transform">
                  <CinemaVideo
                    src="/assets/video/wristband-closeup.mp4"
                    poster="/assets/video/wristband-poster.webp"
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    alt="Cochlea Cap haptic wristband: adjustable black strap with Cochlea Cap emblem and compact tactile controller pod."
                    objectPosition="58% 55%"
                    className="aspect-[16/10] w-full"
                  />
                </div>
              </div>
              <figcaption className="mt-5 flex items-baseline justify-between gap-4 border-t border-ink/10 pt-4">
                <div>
                  <HudLabel>Rev 05 output unit</HudLabel>
                  <p className="mt-1.5 font-display text-[18px] font-medium tracking-[-0.02em] text-pure">
                    Haptic wristband
                  </p>
                </div>
                <HudLabel className="hidden text-accent sm:inline">Directional vibration</HudLabel>
              </figcaption>
            </figure>
          </div>

          {/* 5-Iteration Timeline Rail */}
          <div className="eng-card-reveal eng-timeline mt-16">
            <div className="flex items-baseline justify-between">
              <HudLabel>Hardware iterations</HudLabel>
              <HudLabel className="text-accent">Current · Rev 05</HudLabel>
            </div>
            <div className="relative mt-4">
              <div
                aria-hidden="true"
                className="eng-rev-bar pointer-events-none absolute inset-x-0 top-0 h-[1.5px] origin-left bg-accent"
                style={{ transform: 'scaleX(0)' }}
              />
              <ol className="grid grid-cols-2 gap-y-5 sm:grid-cols-5">
                {REVISIONS.map((item, idx) => {
                  const current = idx === REVISIONS.length - 1;
                  return (
                    <li
                      key={item.rev}
                      className={`border-t pt-4 pr-3 ${
                        current ? 'border-accent' : 'border-ink/15'
                      }`}
                    >
                      <span
                        className={`font-mono text-[11px] tabular-nums ${
                          current ? 'text-accent' : 'text-ink/65'
                        }`}
                      >
                        REV {item.rev}
                      </span>
                      <span
                        className={`mt-2 block text-[12.5px] ${
                          current ? 'font-medium text-pure' : 'text-ink/70'
                        }`}
                      >
                        {item.note}
                      </span>
                    </li>
                  );
                })}
              </ol>
            </div>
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
                <p className="mt-2 text-[13px] text-ink/75">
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
                <p className="mt-2 text-[13px] text-ink/75">
                  Engineered and tested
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
