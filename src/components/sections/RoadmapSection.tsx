'use client';

import React, { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { scrollState, setUISection } from '@/lib/scrollStore';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function RoadmapSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (!sectionRef.current) return;

      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top center',
        end: 'bottom center',
        onEnter: () => setUISection(5),
        onEnterBack: () => setUISection(5),
      });

      if (scrollState.reducedMotion) return;

      gsap.from('.road-reveal', {
        y: 28,
        opacity: 0,
        duration: 0.9,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 76%',
          once: true,
        },
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      id="roadmap"
      aria-labelledby="roadmap-heading"
      className="relative z-10 border-t border-[#0F1714]/[0.10] bg-transparent py-24 md:py-36"
    >
      <div className="mx-auto max-w-[1380px] px-5 md:px-10">
        <div className="max-w-[700px] border border-[#0F1714]/[0.10] bg-white/95 p-6 shadow-sm backdrop-blur-md md:p-8">
          <p className="road-reveal mb-4 font-mono text-[11px] uppercase tracking-[0.2em] text-[#138A72]">
            05 / Roadmap
          </p>
          <h2
            id="roadmap-heading"
            className="road-reveal font-display text-[clamp(2rem,4.4vw,3.75rem)] font-semibold leading-[1.03] tracking-[-0.04em] text-[#0F1714]"
          >
            Focused evolution.
            <span className="block text-[#4A5A54]">Built for daily reliability.</span>
          </h2>
          <p className="road-reveal mt-5 max-w-[52ch] text-base leading-relaxed text-[#4A5A54]">
            Two practical priorities advancing the wearable platform without speculative bloat.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Milestone 01: Companion Mobile App */}
          <article className="road-reveal editorial-card flex flex-col justify-between p-7 md:p-9 lg:col-span-7">
            <div>
              <div className="flex items-center justify-between border-b border-[#0F1714]/[0.10] pb-4">
                <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#138A72]">
                  Priority 01 · Companion Mobile App
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#5E7069]">
                  Android &amp; Portal
                </span>
              </div>

              <h3 className="mt-6 font-display text-2xl font-semibold tracking-tight text-[#0F1714]">
                Live Sound Dashboard, Battery Health &amp; GPS SOS
              </h3>
              <p className="mt-3 max-w-[50ch] text-[15px] leading-relaxed text-[#4A5A54]">
                Direct companion interface linking your Cochlea Cap and wristband to real-time
                ambient decibel curves, battery telemetry, and one-tap emergency SOS broadcast
                with live GPS location.
              </p>
            </div>

            {/* Clean architectural telemetry schematic */}
            <div className="mt-8 grid grid-cols-1 gap-3 border-t border-[#0F1714]/[0.10] pt-6 sm:grid-cols-3">
              <div className="border border-[#0F1714]/[0.10] bg-[#F5F7F6] p-4">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#5E7069]">
                  Telemetry
                </span>
                <p className="mt-2 font-display text-sm font-medium text-[#0F1714]">
                  Live Sound Dashboard
                </p>
              </div>
              <div className="border border-[#0F1714]/[0.10] bg-[#F5F7F6] p-4">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#5E7069]">
                  Power State
                </span>
                <p className="mt-2 font-display text-sm font-medium text-[#0F1714]">
                  Battery Health Monitor
                </p>
              </div>
              <div className="border border-[#C93B37]/40 bg-[#F5F7F6] p-4">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#C93B37]">
                  Emergency
                </span>
                <p className="mt-2 font-display text-sm font-medium text-[#0F1714]">
                  SOS with Live GPS
                </p>
              </div>
            </div>
          </article>

          {/* Milestone 02: INMP441 + TinyML Pipeline */}
          <article className="road-reveal editorial-card flex flex-col justify-between p-7 md:p-9 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between border-b border-[#0F1714]/[0.10] pb-4">
                <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#138A72]">
                  Priority 02 · Core Hardware &amp; ML
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#5E7069]">
                  Ongoing
                </span>
              </div>

              <h3 className="mt-6 font-display text-2xl font-semibold tracking-tight text-[#0F1714]">
                INMP441 + TinyML Pipeline Refinement
              </h3>
              <p className="mt-3 text-[15px] leading-relaxed text-[#4A5A54]">
                Continued engineering of the digital MEMS microphone array, acoustic classification
                weights, and enclosure weather-sealing for sustained street reliability.
              </p>
            </div>

            <ul className="mt-8 space-y-3 border-t border-[#0F1714]/[0.10] pt-6 text-sm text-[#4A5A54]">
              <li className="flex items-center gap-3">
                <span className="h-1.5 w-1.5 bg-[#138A72]" />
                Higher accuracy between emergency sirens and traffic horns
              </li>
              <li className="flex items-center gap-3">
                <span className="h-1.5 w-1.5 bg-[#138A72]" />
                Lower latency and power draw across continuous urban operation
              </li>
              <li className="flex items-center gap-3">
                <span className="h-1.5 w-1.5 bg-[#138A72]" />
                Overall system durability for real-world everyday wear
              </li>
            </ul>
          </article>
        </div>
      </div>
    </section>
  );
}
