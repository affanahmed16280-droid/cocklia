'use client';

import React, { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { bodyL, displayL, Eyebrow, Frame, HudLabel } from '@/components/ui/primitives';
import { scrollState, setUISection } from '@/lib/scrollStore';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function ProblemSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const count70Ref = useRef<HTMLSpanElement>(null);
  const countCostRef = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      if (!sectionRef.current) return;

      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top center',
        end: 'bottom center',
        onEnter: () => setUISection(1),
        onEnterBack: () => setUISection(1),
      });

      if (scrollState.reducedMotion) {
        if (count70Ref.current) count70Ref.current.textContent = '70';
        if (countCostRef.current) countCostRef.current.textContent = '1.23';
        return;
      }

      gsap.from('.prob-line', {
        yPercent: 105,
        opacity: 0,
        duration: 0.95,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.prob-headline',
          start: 'top 82%',
          once: true,
        },
      });

      gsap.from('.prob-card', {
        y: 36,
        opacity: 0,
        duration: 0.85,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.prob-grid',
          start: 'top 84%',
          once: true,
        },
      });

      const counter70 = { val: 0 };
      gsap.to(counter70, {
        val: 70,
        duration: 1.4,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: '.prob-grid',
          start: 'top 82%',
          once: true,
        },
        onUpdate: () => {
          if (count70Ref.current) {
            count70Ref.current.textContent = String(Math.round(counter70.val));
          }
        },
      });

      const counterCost = { val: 0 };
      gsap.to(counterCost, {
        val: 1.23,
        duration: 1.4,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: '.prob-grid',
          start: 'top 82%',
          once: true,
        },
        onUpdate: () => {
          if (countCostRef.current) {
            countCostRef.current.textContent = counterCost.val.toFixed(2);
          }
        },
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      id="problem"
      aria-labelledby="problem-heading"
      className="relative z-10 border-t border-ink/[0.08] bg-transparent py-24 md:py-36"
    >
      <Frame>
        <div className="mb-14 max-w-[900px] border border-ink/[0.10] bg-canvas/82 p-6 backdrop-blur-md md:p-9">
          <Eyebrow index="02" label="The problem" className="mb-6" />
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
        </div>

        {/* 3-column architectural stat strip over live 3D stage */}
        <div
          className="prob-grid grid grid-cols-1 divide-y divide-ink/[0.08] border border-ink/[0.10] bg-canvas/82 backdrop-blur-md md:grid-cols-3 md:divide-x md:divide-y-0"
          role="list"
        >
          <article className="prob-card flex flex-col justify-between p-7 md:p-10" role="listitem">
            <HudLabel>Worldwide</HudLabel>
            <p className="my-8 font-display text-[clamp(3.8rem,7.2vw,6.8rem)] font-medium leading-[0.86] tracking-tightest text-ink tabular-nums">
              <span ref={count70Ref}>70</span>
              <span className="text-ink/35">M</span>
            </p>
            <p className="text-[14.5px] leading-relaxed text-ink/55 md:text-[15.5px]">
              people worldwide are deaf or severely hard of hearing.
            </p>
          </article>

          <article className="prob-card flex flex-col justify-between p-7 md:p-10" role="listitem">
            <HudLabel>Cochlear implant</HudLabel>
            <p className="my-8 font-display text-[clamp(3.8rem,7.2vw,6.8rem)] font-medium leading-[0.86] tracking-tightest text-ink tabular-nums">
              <span ref={countCostRef}>1.23</span>
            </p>
            <p className="text-[14.5px] leading-relaxed text-ink/55 md:text-[15.5px]">
              crore BDT — roughly. Plus{' '}
              <strong className="font-medium text-ink">invasive surgery</strong>.
            </p>
          </article>

          <article className="prob-card flex flex-col justify-between p-7 md:p-10" role="listitem">
            <HudLabel>Who can afford it</HudLabel>
            <p className="my-8 font-display text-[clamp(3.8rem,7.2vw,6.8rem)] font-medium leading-[0.86] tracking-tightest text-ink/35">
              Few.
            </p>
            <p className="text-[14.5px] leading-relaxed text-ink/55 md:text-[15.5px]">
              For most deaf people, the only established path to sound is out of reach.
            </p>
          </article>
        </div>

        {/* Solution Philosophy Bridge */}
        <div className="mt-14 grid grid-cols-1 gap-8 border border-ink/[0.10] bg-canvas/82 p-7 backdrop-blur-md md:p-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-5">
            <HudLabel>The approach</HudLabel>
            <h3 className="mt-4 font-display text-[clamp(1.65rem,3vw,2.6rem)] font-medium leading-[1.06] tracking-display text-ink">
              We don&apos;t try to restore hearing.{' '}
              <span className="text-ink/40">
                We extend what you already see — into every direction.
              </span>
            </h3>
          </div>
          <div className="lg:col-span-7">
            <p className={`max-w-[54ch] ${bodyL}`}>
              Deaf people already read the world in front of them with remarkable precision. Cochlea
              Cap covers everything else — behind, left and right — and turns it into touch on your
              wrist.
            </p>
          </div>
        </div>
      </Frame>
    </section>
  );
}
