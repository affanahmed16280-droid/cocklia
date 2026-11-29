'use client';

import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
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
  code: string;
  title: string;
  desc: string;
  spec: string;
}[] = [
  {
    id: 'mics',
    code: 'SUBSYSTEM · 01',
    title: 'INMP441 Digital MEMS Arrays',
    desc: 'High-fidelity digital I2S MEMS microphone capsules continuously sample ambient acoustics with clean signal integrity for sub-millisecond time-of-arrival calculation.',
    spec: '24-bit I2S · High SNR',
  },
  {
    id: 'mcu',
    code: 'SUBSYSTEM · 02',
    title: 'On-Device TinyML Classification',
    desc: 'Edge inference models execute directly on the cap-mounted microcontroller to intelligently categorize hazards — e.g., distinguishing emergency ambulances from regular horns.',
    spec: 'Local Edge Inference',
  },
  {
    id: 'band',
    code: 'SUBSYSTEM · 03',
    title: '4-Motor Directional Wristband',
    desc: 'Four dedicated actuators map directly to front, back, left, and right quadrants, pulsing distinct waveforms onto the wrist without obscuring ambient vision.',
    spec: '4× Isolated Actuators',
  },
];

const ITERATIONS = [
  { num: '01', label: 'Concept Proof' },
  { num: '02', label: 'Analog Array' },
  { num: '03', label: 'Wrist Haptics' },
  { num: '04', label: 'Field Enclosure' },
  { num: '05', label: 'INMP441 + TinyML', current: true },
];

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
      className="relative z-10 border-t border-[#0F1714]/[0.10]"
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
          <div className="mx-auto w-full max-w-[1380px] px-5 md:px-10">
            <div className="max-w-[470px]">
              <div className="border border-[#0F1714]/[0.10] bg-white/95 px-4 py-3 shadow-sm backdrop-blur-md md:border-0 md:bg-transparent md:p-0 md:shadow-none md:backdrop-blur-none">
                <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.2em] text-[#138A72]">
                  04 / Engineering Progress
                </p>
                <h2
                  id="engineering-heading"
                  className="font-display text-[clamp(1.75rem,3.4vw,3.05rem)] font-semibold leading-[1.03] tracking-[-0.04em] text-[#0F1714]"
                >
                  Five iterations.
                  <span className="block text-[#4A5A54]">Latest architecture.</span>
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-[#4A5A54] md:text-[15px]">
                  Hover a subsystem to isolate its geometry inside the exploded hardware stack.
                </p>
              </div>

              <div className="mt-4 divide-y divide-[#0F1714]/[0.10] border border-[#0F1714]/[0.12] bg-white/95 shadow-sm backdrop-blur-md">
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
                      className={`cursor-default p-3.5 transition-colors md:p-4 ${
                        isActive ? 'bg-[#F5F7F6]' : 'hover:bg-[#F5F7F6]/60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`font-mono text-[10px] uppercase tracking-[0.16em] ${
                            isActive ? 'text-[#138A72]' : 'text-[#5E7069]'
                          }`}
                        >
                          {sub.code}
                        </span>
                        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#4A5A54]">
                          {sub.spec}
                        </span>
                      </div>
                      <h3 className="mt-1.5 font-display text-base font-medium tracking-tight text-[#0F1714] md:text-[17px]">
                        {sub.title}
                      </h3>
                      <p className="mt-1.5 hidden text-[13px] leading-relaxed text-[#4A5A54] md:block">
                        {sub.desc}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Part B: Real Latest Hardware Studio Showcase & Verified Track Record */}
      <div className="border-t border-[#0F1714]/[0.10] bg-white/95 py-24 backdrop-blur-sm md:py-32">
        <div className="mx-auto max-w-[1380px] px-5 md:px-10">
          <div className="mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#138A72]">
                Latest Production Hardware
              </p>
              <h3 className="mt-3 font-display text-[clamp(1.75rem,3.4vw,2.8rem)] font-semibold leading-[1.06] tracking-[-0.035em] text-[#0F1714]">
                Cap sensing unit &amp; wrist haptic unit.
              </h3>
            </div>
            <p className="max-w-[44ch] text-sm leading-relaxed text-[#4A5A54]">
              Engineered and tested in Dhaka across five hardware revisions — pairing INMP441
              MEMS acoustic arrays with on-device TinyML hazard classification.
            </p>
          </div>

          {/* Primary Product Images Studio Plates */}
          <div className="eng-gallery grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* ▼ PRODUCT IMAGE PLACEHOLDER 1 — Latest Cochlea Cap hardware photo.
                 To replace: drop updated studio render at /public/assets/product/cochlea-cap.webp (.png) */}
            <figure className="eng-card-reveal editorial-card group overflow-hidden">
              <div className="relative flex aspect-[4/3] items-center justify-center bg-white p-8 md:p-12">
                <picture className="w-full max-w-[500px] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]">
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
              <figcaption className="flex flex-wrap items-center justify-between gap-3 border-t border-[#0F1714]/[0.10] px-6 py-4">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#138A72]">
                    Headset Sensing Unit · Rev 05
                  </span>
                  <p className="mt-1 font-display text-base font-medium text-[#0F1714]">
                    Cochlea Cap — INMP441 + TinyML Pod
                  </p>
                </div>
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#5E7069]">
                  TDOA Acoustic Array
                </span>
              </figcaption>
            </figure>

            {/* ▼ PRODUCT IMAGE PLACEHOLDER 2 — Latest Haptic Wristband hardware photo.
                 To replace: drop updated studio render at /public/assets/product/haptic-band.webp (.png) */}
            <figure className="eng-card-reveal editorial-card group overflow-hidden">
              <div className="relative flex aspect-[4/3] items-center justify-center bg-white p-8 md:p-12">
                <picture className="w-full max-w-[460px] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]">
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
              <figcaption className="flex flex-wrap items-center justify-between gap-3 border-t border-[#0F1714]/[0.10] px-6 py-4">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#138A72]">
                    Tactile Output Unit · 4 Motors
                  </span>
                  <p className="mt-1 font-display text-base font-medium text-[#0F1714]">
                    Directional Haptic Wristband
                  </p>
                </div>
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#5E7069]">
                  Front / Back / Left / Right
                </span>
              </figcaption>
            </figure>
          </div>

          {/* 5-Iteration Timeline Rail */}
          <div className="eng-card-reveal mt-12 border border-[#0F1714]/[0.10] bg-[#F5F7F6] p-6 md:p-8">
            <div className="mb-5 flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#5E7069]">
                Hardware Evolution
              </span>
              <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#138A72]">
                5 Iterations Built
              </span>
            </div>
            <ol className="grid grid-cols-2 gap-4 sm:grid-cols-5">
              {ITERATIONS.map((it) => (
                <li
                  key={it.num}
                  className={`border-t pt-3 ${
                    it.current ? 'border-[#138A72]' : 'border-[#0F1714]/[0.12]'
                  }`}
                >
                  <span
                    className={`font-mono text-xs tabular-nums ${
                      it.current ? 'text-[#138A72]' : 'text-[#5E7069]'
                    }`}
                  >
                    REV {it.num}
                  </span>
                  <p
                    className={`mt-1 text-sm font-medium ${
                      it.current ? 'text-[#0F1714]' : 'text-[#4A5A54]'
                    }`}
                  >
                    {it.label}
                  </p>
                </li>
              ))}
            </ol>
          </div>

          {/* 4 Verified Track Record Metrics */}
          <dl className="eng-card-reveal mt-6 grid grid-cols-2 divide-y divide-[#0F1714]/[0.10] border border-[#0F1714]/[0.10] bg-white md:grid-cols-4 md:divide-x md:divide-y-0">
            <div className="p-6 md:p-7">
              <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#5E7069]">
                Hardware Revisions
              </dt>
              <dd className="mt-3 font-display text-3xl font-semibold text-[#0F1714] tabular-nums md:text-4xl">
                5
              </dd>
            </div>
            <div className="p-6 md:p-7">
              <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#5E7069]">
                Prestigious Awards
              </dt>
              <dd className="mt-3 font-display text-3xl font-semibold text-[#138A72] tabular-nums md:text-4xl">
                10
              </dd>
            </div>
            <div className="p-6 md:p-7">
              <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#5E7069]">
                Engineering Competitions
              </dt>
              <dd className="mt-3 font-display text-3xl font-semibold text-[#0F1714] tabular-nums md:text-4xl">
                13
              </dd>
            </div>
            <div className="p-6 md:p-7">
              <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#5E7069]">
                Peer-Reviewed Paper
              </dt>
              <dd className="mt-3 font-display text-3xl font-semibold text-[#0F1714] tabular-nums md:text-4xl">
                1
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
