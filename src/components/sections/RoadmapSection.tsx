'use client';

import React, { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ScrollSection } from '@/components/layout/ScrollSection';
import { useSmoothScroll } from '@/components/SmoothScrollProvider';
import { displayL, Eyebrow, Frame, HudLabel, LiveDot } from '@/components/ui/primitives';
import { SECTION_BY_ID } from '@/config/sections';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export interface RoadmapItem {
  status: 'Now' | 'Next' | 'Ongoing';
  title: string;
  body: string;
  points: string[];
}

/**
 * Roadmap entries mirror the priorities already published on the live site.
 * Replace via the `items` prop when the plan changes.
 */
export const ROADMAP_ITEMS: RoadmapItem[] = [
  {
    status: 'Now',
    title: 'Rev 05 hardware',
    body: 'INMP441 microphone array with on-device TinyML, paired with the directional wristband.',
    points: ['Field-tested in Dhaka', 'Detection at 95 dB', 'Sound to wrist in under 1 s'],
  },
  {
    status: 'Next',
    title: 'Companion app',
    body: 'An Android app and dashboard that connect to the cap and wristband.',
    points: ['Live sound view', 'Battery status', 'SOS with location'],
  },
  {
    status: 'Ongoing',
    title: 'Refinement',
    body: 'Making the system better at the things that matter on a real street, every day.',
    points: ['Telling sirens from horns', 'Lower latency and power', 'Everyday durability'],
  },
];

export interface RoadmapSectionProps {
  headerSlot?: React.ReactNode;
  milestonesSlot?: React.ReactNode;
  items?: RoadmapItem[];
}

export function RoadmapSection({ headerSlot, milestonesSlot, items = ROADMAP_ITEMS }: RoadmapSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const { reducedMotion } = useSmoothScroll();
  const meta = SECTION_BY_ID.roadmap;

  useGSAP(
    () => {
      if (!sectionRef.current || reducedMotion) return;
      gsap.from('.road-reveal', {
        y: 32,
        opacity: 0,
        duration: 1.3,
        stagger: 0.1,
        ease: 'expo.out',
        scrollTrigger: { trigger: sectionRef.current, start: 'top 72%', once: true },
      });
      gsap.from('.road-rule', {
        scaleX: 0,
        transformOrigin: 'left center',
        duration: 1.6,
        stagger: 0.12,
        ease: 'expo.out',
        scrollTrigger: { trigger: '.road-list', start: 'top 80%', once: true },
      });
    },
    { scope: sectionRef, dependencies: [reducedMotion], revertOnUpdate: true }
  );

  return (
    <ScrollSection
      ref={sectionRef}
      sectionId="roadmap"
      ariaLabelledBy="roadmap-heading"
      className="relative z-10 bg-canvas py-32 md:py-48"
    >
      <Frame>
        {headerSlot ?? (
          <header>
            <Eyebrow index={meta.num} label="Roadmap" className="road-reveal mb-10" />
            <h2 id="roadmap-heading" className={`road-reveal ${displayL}`}>
              What comes next.
              <span className="block text-ink/35">Nothing we can’t build.</span>
            </h2>
          </header>
        )}

        {milestonesSlot ?? (
          <ol className="road-list mt-20 md:mt-28">
            {items.map((item) => (
              <li key={item.title} className="road-reveal">
                <div className="road-rule h-px w-full bg-ink/[0.12]" />
                <div className="grid grid-cols-1 gap-6 py-10 md:grid-cols-12 md:gap-10 md:py-14">
                  <div className="flex items-center gap-3 md:col-span-2">
                    <LiveDot active={item.status === 'Now'} />
                    <HudLabel className={item.status === 'Now' ? 'text-ink/80' : ''}>{item.status}</HudLabel>
                  </div>
                  <div className="md:col-span-5">
                    <h3 className="font-display text-[clamp(1.75rem,3vw,2.75rem)] font-medium leading-[1.02] tracking-display text-ink">
                      {item.title}
                    </h3>
                    <p className="mt-4 max-w-[40ch] text-[15px] leading-relaxed text-ink/55 md:text-[16px]">
                      {item.body}
                    </p>
                  </div>
                  <ul className="flex flex-col gap-3 md:col-span-5 md:pt-2">
                    {item.points.map((p) => (
                      <li
                        key={p}
                        className="flex items-baseline gap-4 font-mono text-[12px] uppercase tracking-[0.12em] text-ink/55"
                      >
                        <span aria-hidden="true" className="h-px w-4 translate-y-[-3px] bg-ink/25" />
                        {p}
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
            <li aria-hidden="true" className="road-rule h-px w-full bg-ink/[0.08]" />
          </ol>
        )}
      </Frame>
    </ScrollSection>
  );
}
