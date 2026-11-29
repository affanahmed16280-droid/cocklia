'use client';

import React, { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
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

      if (scrollState.reducedMotion) return;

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
        val: 23,
        duration: 1.4,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: '.prob-grid',
          start: 'top 82%',
          once: true,
        },
        onUpdate: () => {
          if (countCostRef.current) {
            countCostRef.current.textContent = String(Math.round(counterCost.val));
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
      className="relative z-10 border-t border-[#0F1714]/[0.10] bg-transparent py-24 md:py-36"
    >
      <div className="mx-auto max-w-[1380px] px-5 md:px-10">
        <div className="mb-14 max-w-[820px] border border-[#0F1714]/[0.10] bg-white/95 p-6 shadow-sm backdrop-blur-md md:p-8">
          <p className="mb-5 font-mono text-[11px] uppercase tracking-[0.2em] text-[#138A72]">
            01 / The Problem
          </p>
          <h2
            id="problem-heading"
            className="prob-headline font-display text-[clamp(2rem,4.5vw,3.9rem)] font-semibold leading-[1.03] tracking-[-0.04em] text-[#0F1714]"
          >
            <span className="reveal-mask">
              <span className="reveal-line prob-line">
                The street gives its warnings in sound.
              </span>
            </span>
            <span className="reveal-mask">
              <span className="reveal-line prob-line text-[#4A5A54]">
                Millions are shut out by cost and surgery.
              </span>
            </span>
          </h2>
        </div>

        {/* 3-column architectural stat strip */}
        <div
          className="prob-grid grid grid-cols-1 divide-y divide-[#0F1714]/[0.10] border border-[#0F1714]/[0.10] bg-[#F5F7F6]/95 shadow-sm backdrop-blur-md md:grid-cols-3 md:divide-x md:divide-y-0"
          role="list"
        >
          <article className="prob-card flex flex-col justify-between p-7 md:p-9" role="listitem">
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#5E7069]">
              Global Prevalence
            </span>
            <p className="my-8 font-display text-[clamp(3.2rem,5.2vw,4.7rem)] font-semibold leading-none tracking-[-0.05em] text-[#0F1714] tabular-nums">
              <span ref={count70Ref}>70</span>
              <span className="ml-1.5 text-[0.42em] font-medium tracking-normal text-[#138A72]">
                million
              </span>
            </p>
            <p className="text-sm leading-relaxed text-[#4A5A54] md:text-[15px]">
              people worldwide are deaf or severely hard of hearing.
            </p>
          </article>

          <article className="prob-card flex flex-col justify-between p-7 md:p-9" role="listitem">
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#5E7069]">
              Implant Barrier
            </span>
            <p className="my-8 font-display text-[clamp(2.2rem,3.6vw,3.2rem)] font-semibold leading-none tracking-[-0.045em] text-[#0F1714] tabular-nums">
              1 crore <span ref={countCostRef}>23</span>
              <span className="ml-2 text-[0.45em] font-medium tracking-normal text-[#4A5A54]">
                lakh BDT
              </span>
            </p>
            <p className="text-sm leading-relaxed text-[#4A5A54] md:text-[15px]">
              minimum cost of a cochlear implant — alongside{' '}
              <strong className="font-medium text-[#0F1714]">
                highly invasive neurosurgery
              </strong>
              .
            </p>
          </article>

          <article className="prob-card flex flex-col justify-between p-7 md:p-9" role="listitem">
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#5E7069]">
              Socioeconomic Gap
            </span>
            <p className="my-8 font-display text-[clamp(2.4rem,4vw,3.5rem)] font-semibold leading-[1.02] tracking-[-0.04em] text-[#0F1714]">
              80%
              <span className="mt-1 block text-[0.65em] text-[#138A72]">Cannot Afford Surgery</span>
            </p>
            <p className="text-sm leading-relaxed text-[#4A5A54] md:text-[15px]">
              Low and middle-income families face an insurmountable financial and surgical barrier — not merely a medical one.
            </p>
          </article>
        </div>

        {/* Solution Philosophy Bridge */}
        <div className="mt-16 grid grid-cols-1 gap-8 border border-[#0F1714]/[0.10] bg-white/95 p-7 shadow-sm backdrop-blur-md md:p-9 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-5">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#138A72]">
              Solution Philosophy
            </p>
            <h3 className="mt-3 font-display text-[clamp(1.65rem,3.1vw,2.5rem)] font-semibold leading-[1.08] tracking-[-0.035em] text-[#0F1714]">
              Extend sight into 360° awareness.
            </h3>
          </div>
          <div className="lg:col-span-7">
            <p className="max-w-[58ch] text-base leading-relaxed text-[#4A5A54] md:text-[17px]">
              Instead of attempting invasive sound restoration, Cochlea Cap builds on what deaf
              individuals already excel at —{' '}
              <strong className="font-medium text-[#0F1714]">
                forward visual awareness and lip-reading
              </strong>{' '}
              — expanding that confidence behind them and to both sides through intuitive haptic
              pulses on the wrist.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
