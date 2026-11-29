'use client';

import React, { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ScrollSection } from '@/components/layout/ScrollSection';
import { useSmoothScroll } from '@/components/SmoothScrollProvider';
import { bodyL, displayL, Eyebrow, Frame, HudLabel } from '@/components/ui/primitives';
import { SECTION_BY_ID } from '@/config/sections';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export interface ProblemSectionProps {
  headerSlot?: React.ReactNode;
  statsSlot?: React.ReactNode;
  bridgeSlot?: React.ReactNode;
}

export function ProblemSection({ headerSlot, statsSlot, bridgeSlot }: ProblemSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const count70Ref = useRef<HTMLSpanElement>(null);
  const countCostRef = useRef<HTMLSpanElement>(null);
  const { reducedMotion } = useSmoothScroll();
  const meta = SECTION_BY_ID.problem;

  useGSAP(
    () => {
      if (!sectionRef.current || reducedMotion) return;

      gsap.from('.prob-line', {
        yPercent: 110,
        duration: 1.3,
        stagger: 0.09,
        ease: 'expo.out',
        scrollTrigger: { trigger: '.prob-headline', start: 'top 82%', once: true },
      });

      gsap.from('.prob-stat', {
        y: 40,
        opacity: 0,
        duration: 1.3,
        stagger: 0.12,
        ease: 'expo.out',
        scrollTrigger: { trigger: '.prob-grid', start: 'top 80%', once: true },
      });

      gsap.from('.prob-rule', {
        scaleX: 0,
        transformOrigin: 'left center',
        duration: 1.6,
        ease: 'expo.out',
        scrollTrigger: { trigger: '.prob-grid', start: 'top 85%', once: true },
      });

      const c70 = { v: 0 };
      gsap.to(c70, {
        v: 70,
        duration: 2,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.prob-grid', start: 'top 78%', once: true },
        onUpdate: () => {
          if (count70Ref.current) count70Ref.current.textContent = String(Math.round(c70.v));
        },
      });

      const cCost = { v: 0 };
      gsap.to(cCost, {
        v: 1.23,
        duration: 2,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.prob-grid', start: 'top 78%', once: true },
        onUpdate: () => {
          if (countCostRef.current) countCostRef.current.textContent = cCost.v.toFixed(2);
        },
      });

      gsap.from('.prob-bridge-word', {
        opacity: 0.12,
        stagger: 0.04,
        ease: 'none',
        scrollTrigger: {
          trigger: '.prob-bridge',
          start: 'top 80%',
          end: 'bottom 55%',
          scrub: true,
        },
      });
    },
    { scope: sectionRef, dependencies: [reducedMotion], revertOnUpdate: true }
  );

  const bridgeA = 'We don’t try to restore hearing.';
  const bridgeB = 'We extend what you already see — into every direction.';

  return (
    <ScrollSection
      ref={sectionRef}
      sectionId="problem"
      ariaLabelledBy="problem-heading"
      className="relative z-10 bg-canvas py-32 md:py-48"
    >
      <Frame>
        {headerSlot ?? (
          <header className="max-w-[1100px]">
            <Eyebrow index={meta.num} label="The problem" className="mb-10" />
            <h2 id="problem-heading" className={`prob-headline ${displayL}`}>
              <span className="reveal-mask">
                <span className="reveal-line prob-line">The street warns in sound.</span>
              </span>
              <span className="reveal-mask">
                <span className="reveal-line prob-line text-ink/35">
                  Millions never hear it coming.
                </span>
              </span>
            </h2>
          </header>
        )}

        {statsSlot ?? (
          <div className="prob-grid mt-24 md:mt-36">
            <div className="prob-rule h-px w-full bg-ink/[0.12]" />
            <div className="grid grid-cols-1 md:grid-cols-3">
              <article className="prob-stat border-b border-ink/[0.08] py-10 md:border-b-0 md:border-r md:py-12 md:pr-10">
                <HudLabel>Worldwide</HudLabel>
                <p className="mt-8 font-display text-[clamp(5rem,11vw,10.5rem)] font-medium leading-[0.85] tracking-tightest text-ink tabular-nums">
                  <span ref={count70Ref}>70</span>
                  <span className="text-ink/30">M</span>
                </p>
                <p className="mt-8 max-w-[30ch] text-[15px] leading-relaxed text-ink/55">
                  people are deaf or severely hard of hearing.
                </p>
              </article>

              <article className="prob-stat border-b border-ink/[0.08] py-10 md:border-b-0 md:border-r md:px-10 md:py-12">
                <HudLabel>Cochlear implant</HudLabel>
                <p className="mt-8 font-display text-[clamp(5rem,11vw,10.5rem)] font-medium leading-[0.85] tracking-tightest text-ink tabular-nums">
                  <span ref={countCostRef}>1.23</span>
                </p>
                <p className="mt-8 max-w-[30ch] text-[15px] leading-relaxed text-ink/55">
                  crore BDT — roughly. Plus invasive surgery.
                </p>
              </article>

              <article className="prob-stat py-10 md:py-12 md:pl-10">
                <HudLabel>Who can afford it</HudLabel>
                <p className="mt-8 font-display text-[clamp(5rem,11vw,10.5rem)] font-medium leading-[0.85] tracking-tightest text-ink/30">
                  Few.
                </p>
                <p className="mt-8 max-w-[30ch] text-[15px] leading-relaxed text-ink/55">
                  For most deaf people, the only established path to sound is out of reach.
                </p>
              </article>
            </div>
            <div className="h-px w-full bg-ink/[0.08]" />
          </div>
        )}

        {bridgeSlot ?? (
          <div className="prob-bridge mt-32 grid grid-cols-1 gap-10 md:mt-48 lg:grid-cols-12">
            <div className="lg:col-span-3">
              <HudLabel>The approach</HudLabel>
            </div>
            <div className="lg:col-span-9">
              <p className="font-display text-[clamp(1.9rem,4vw,3.6rem)] font-medium leading-[1.08] tracking-display text-ink">
                {bridgeA.split(' ').map((w, i) => (
                  <span key={`a${i}`} className="prob-bridge-word">
                    {w}{' '}
                  </span>
                ))}
                <span className="text-ink/40">
                  {bridgeB.split(' ').map((w, i) => (
                    <span key={`b${i}`} className="prob-bridge-word">
                      {w}{' '}
                    </span>
                  ))}
                </span>
              </p>
              <p className={`mt-10 max-w-[56ch] ${bodyL}`}>
                Deaf people already read the world in front of them with remarkable precision. Cochlea
                Cap covers everything else — behind, left and right — and turns it into touch.
              </p>
            </div>
          </div>
        )}
      </Frame>
    </ScrollSection>
  );
}
