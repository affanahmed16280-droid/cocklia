'use client';

import React, { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import {
  bodyL,
  displayL,
  Frame,
  HudLabel,
  LiveDot,
  SectionLabel,
} from '@/components/ui/primitives';
import { scrollState, setUISection } from '@/lib/scrollStore';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const ITEMS = [
  {
    status: 'Current' as const,
    title: 'Rev 05 hardware',
    body: 'INMP441 MEMS microphone array with on-device TinyML, paired with the directional haptic wristband.',
    points: [
      'Field-tested in Dhaka',
      'Calibrated 95 dB alert threshold',
      'Directional wrist alert in under 1 s',
    ],
  },
  {
    status: 'Next' as const,
    title: 'Companion Android app & dashboard',
    body: 'Connecting the cap and wristband to an Android companion app and web portal for everyday visibility.',
    points: [
      'Live device and battery status',
      'Alert history and sensitivity controls',
      'SOS alerts with location sharing',
    ],
  },
  {
    status: 'Ongoing' as const,
    title: 'Acoustic & ergonomic refinement',
    body: 'Focused engineering updates grounded in daily street conditions and feedback from deaf testers.',
    points: [
      'Distinguishing sirens from horns',
      'Lower power draw for full-day wear',
      'Weather resistance and strap durability',
    ],
  },
];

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
        y: 26,
        opacity: 0,
        duration: 0.85,
        stagger: 0.09,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 78%',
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
      className="relative z-10 border-t border-ink/10 bg-canvas py-24 md:py-36"
    >
      <Frame>
        <header className="road-reveal grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <SectionLabel className="mb-5">Roadmap</SectionLabel>
            <h2 id="roadmap-heading" className={displayL}>
              Practical steps forward.
            </h2>
          </div>
          <p className={`lg:col-span-5 ${bodyL}`}>
            Continued refinement around what makes daily navigation calmer, clearer, and easier to
            trust.
          </p>
        </header>

        <ol className="mt-12 divide-y divide-ink/10 border border-ink/10 bg-raised">
          {ITEMS.map((item) => (
            <li
              key={item.title}
              className="road-reveal grid grid-cols-1 gap-6 p-7 md:grid-cols-12 md:gap-10 md:p-10"
            >
              <div className="flex items-center gap-3 md:col-span-2">
                <LiveDot active={item.status === 'Current'} />
                <HudLabel className={item.status === 'Current' ? 'text-ink' : ''}>
                  {item.status}
                </HudLabel>
              </div>
              <div className="md:col-span-5">
                <h3 className="font-display text-[clamp(1.55rem,2.5vw,2.25rem)] font-medium leading-[1.08] tracking-display text-pure">
                  {item.title}
                </h3>
                <p className="mt-3 max-w-[40ch] text-[14.5px] leading-relaxed text-ink/65 md:text-[15.5px]">
                  {item.body}
                </p>
              </div>
              <ul className="flex flex-col gap-3 md:col-span-5 md:pt-1">
                {item.points.map((p) => (
                  <li
                    key={p}
                    className="flex items-baseline gap-3.5 text-[14px] text-ink/75"
                  >
                    <span
                      aria-hidden="true"
                      className="h-px w-4 translate-y-[-4px] bg-ink/30"
                    />
                    {p}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </Frame>
    </section>
  );
}
