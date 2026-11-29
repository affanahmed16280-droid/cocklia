'use client';

import React, { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { displayL, Eyebrow, Frame, HudLabel, LiveDot } from '@/components/ui/primitives';
import { scrollState, setUISection } from '@/lib/scrollStore';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const ITEMS = [
  {
    status: 'Now' as const,
    title: 'Rev 05 hardware',
    body: 'INMP441 microphone array with on-device TinyML, paired with the directional wristband.',
    points: ['Field-tested in Dhaka', 'Detection at 95 dB', 'Sound to wrist in under 1 s'],
  },
  {
    status: 'Next' as const,
    title: 'Companion app',
    body: 'An Android app and dashboard that connect to the cap and wristband.',
    points: ['Live sound view', 'Battery status', 'SOS with location'],
  },
  {
    status: 'Ongoing' as const,
    title: 'Refinement',
    body: 'Making the system better at the things that matter on a real street, every day.',
    points: ['Telling sirens from horns', 'Lower latency and power', 'Everyday durability'],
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
      className="relative z-10 border-t border-ink/[0.08] bg-transparent py-24 md:py-36"
    >
      <Frame>
        <header className="road-reveal max-w-[740px] border border-ink/[0.10] bg-canvas/84 p-6 backdrop-blur-md md:p-9">
          <Eyebrow index="06" label="Roadmap" className="mb-6" />
          <h2 id="roadmap-heading" className={displayL}>
            What comes next.
            <span className="block text-ink/35">Nothing we can&apos;t build.</span>
          </h2>
        </header>

        <ol className="mt-10 divide-y divide-ink/[0.08] border border-ink/[0.10] bg-canvas/84 backdrop-blur-md">
          {ITEMS.map((item) => (
            <li
              key={item.title}
              className="road-reveal grid grid-cols-1 gap-6 p-7 md:grid-cols-12 md:gap-10 md:p-10"
            >
              <div className="flex items-center gap-3 md:col-span-2">
                <LiveDot active={item.status === 'Now'} />
                <HudLabel className={item.status === 'Now' ? 'text-ink/80' : ''}>
                  {item.status}
                </HudLabel>
              </div>
              <div className="md:col-span-5">
                <h3 className="font-display text-[clamp(1.65rem,2.8vw,2.5rem)] font-medium leading-[1.03] tracking-display text-ink">
                  {item.title}
                </h3>
                <p className="mt-3.5 max-w-[40ch] text-[14.5px] leading-relaxed text-ink/55 md:text-[15.5px]">
                  {item.body}
                </p>
              </div>
              <ul className="flex flex-col gap-3 md:col-span-5 md:pt-1">
                {item.points.map((p) => (
                  <li
                    key={p}
                    className="flex items-baseline gap-4 font-mono text-[11.5px] uppercase tracking-[0.14em] text-ink/55"
                  >
                    <span aria-hidden="true" className="h-px w-4 translate-y-[-3px] bg-ink/25" />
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
