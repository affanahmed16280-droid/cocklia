'use client';

import React, { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { MagneticButton } from '@/components/MagneticButton';
import { useSmoothScroll } from '@/components/SmoothScrollProvider';
import { scrollState, setUISection } from '@/lib/scrollStore';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const ANDROID_APP_URL =
  'https://drive.google.com/file/d/1_1FYEbZfdNhrjB4bIUlsegvJd4NPCz2w/view?usp=drivesdk';

export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollTo } = useSmoothScroll();

  useGSAP(
    () => {
      if (!sectionRef.current) return;

      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top center',
        end: 'bottom center',
        onEnter: () => setUISection(0),
        onEnterBack: () => setUISection(0),
      });

      if (scrollState.reducedMotion) return;

      gsap.from('.hero-reveal', {
        yPercent: 105,
        opacity: 0,
        duration: 1.05,
        stagger: 0.07,
        ease: 'power3.out',
        delay: 0.35,
      });

      gsap.from('.hero-fade', {
        y: 22,
        opacity: 0,
        duration: 0.9,
        stagger: 0.08,
        ease: 'power3.out',
        delay: 0.55,
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      id="hero"
      aria-labelledby="hero-headline"
      className="relative z-10 flex min-h-[100svh] flex-col justify-end pb-10 pt-[46svh] md:justify-center md:pb-14 md:pt-24"
    >
      <div className="mx-auto w-full max-w-[1380px] px-5 md:px-10">
        <div className="max-w-[540px] lg:max-w-[590px]">
          <div className="hero-fade mb-6 inline-flex items-center gap-2.5 border border-[#0F1714]/[0.12] bg-white/85 px-3 py-1.5 backdrop-blur-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-[#138A72]" />
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#4A5A54]">
              Directional Haptic Alert Device
            </span>
          </div>

          <h1
            id="hero-headline"
            className="font-display text-[clamp(2.65rem,6.1vw,5.4rem)] font-semibold leading-[0.96] tracking-[-0.045em] text-[#0F1714]"
          >
            <span className="reveal-mask">
              <span className="reveal-line hero-reveal">360° awareness.</span>
            </span>
            <span className="reveal-mask">
              <span className="reveal-line hero-reveal text-[#138A72]">Without surgery.</span>
            </span>
          </h1>

          <p className="hero-fade mt-6 max-w-[44ch] text-[15.5px] leading-relaxed text-[#4A5A54] md:text-[17px]">
            Cochlea Cap detects dangerous sounds and signals their direction through vibration on a
            wristband — giving deaf individuals full 360° situational awareness without expensive
            surgery.
          </p>

          <div className="hero-fade mt-8 flex flex-wrap items-center gap-3.5">
            <MagneticButton
              href="#how-it-works"
              onClick={(e) => {
                e.preventDefault();
                scrollTo('#how-it-works');
              }}
              className="h-12 gap-2.5 bg-[#138A72] px-6 font-mono text-xs font-medium uppercase tracking-[0.16em] text-white hover:bg-[#0F382C]"
            >
              How It Works
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path
                  d="M8 3v10M3.5 8.5 8 13l4.5-4.5"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </MagneticButton>

            <MagneticButton
              href={ANDROID_APP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="h-12 gap-2.5 border border-[#0F1714]/[0.16] bg-white/85 px-6 font-mono text-xs uppercase tracking-[0.16em] text-[#0F1714] hover:border-[#138A72] hover:text-[#138A72]"
            >
              Download Android App
            </MagneticButton>
          </div>

          <dl className="hero-fade mt-10 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-[#0F1714]/[0.10] pt-6 sm:grid-cols-4">
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#5E7069]">
                Coverage
              </dt>
              <dd className="mt-1 font-display text-lg font-semibold text-[#0F1714] tabular-nums">
                360°
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#5E7069]">
                Alert Latency
              </dt>
              <dd className="mt-1 font-display text-lg font-semibold text-[#0F1714] tabular-nums">
                &lt; 1.0 s
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#5E7069]">
                Sensing Core
              </dt>
              <dd className="mt-1 font-display text-lg font-semibold text-[#0F1714]">INMP441</dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#5E7069]">
                Inference
              </dt>
              <dd className="mt-1 font-display text-lg font-semibold text-[#0F1714]">TinyML</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
