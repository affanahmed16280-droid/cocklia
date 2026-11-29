'use client';

import React, { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { MagneticButton } from '@/components/MagneticButton';
import { useSmoothScroll } from '@/components/SmoothScrollProvider';
import {
  ArrowIcon,
  bodyL,
  buttonGhost,
  buttonPrimary,
  displayXL,
  Frame,
  HudLabel,
} from '@/components/ui/primitives';
import { scrollState, setUISection } from '@/lib/scrollStore';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const ANDROID_APP_URL =
  'https://drive.google.com/file/d/1_1FYEbZfdNhrjB4bIUlsegvJd4NPCz2w/view?usp=drivesdk';

const SPECS = [
  { label: 'Coverage', value: '360°' },
  { label: 'Sound to wrist', value: '< 1 s' },
  { label: 'Trigger', value: '95 dB' },
  { label: 'Surgery', value: 'None' },
];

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
      className="relative z-10 flex min-h-[100svh] flex-col justify-end pb-6 pt-[40svh] md:justify-center md:pb-10 md:pt-24"
    >
      <Frame>
        <div className="max-w-[580px] lg:max-w-[640px]">
          <p className="hero-fade mb-5 font-mono text-[11px] uppercase tracking-hud text-ink/45">
            Directional haptic alert system
          </p>

          <h1 id="hero-headline" className={displayXL}>
            <span className="reveal-mask">
              <span className="reveal-line hero-reveal">Feel where</span>
            </span>
            <span className="reveal-mask">
              <span className="reveal-line hero-reveal">
                danger <span className="text-ink/35">comes from.</span>
              </span>
            </span>
          </h1>

          <p className={`hero-fade mt-6 max-w-[44ch] text-pretty ${bodyL}`}>
            Cochlea Cap detects dangerous sounds and tells you their direction through vibration on
            your wrist. Full 360° awareness for deaf people — in under a second, without surgery.
          </p>

          <div className="hero-fade mt-8 flex flex-wrap items-center gap-3">
            <MagneticButton
              href="#how-it-works"
              onClick={(e) => {
                e.preventDefault();
                scrollTo('#how-it-works');
              }}
              className={buttonPrimary}
            >
              See how it works
              <ArrowIcon direction="down" />
            </MagneticButton>

            <MagneticButton
              href={ANDROID_APP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonGhost}
            >
              Android app
              <ArrowIcon direction="up-right" />
            </MagneticButton>
          </div>

          <dl className="hero-fade mt-10 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-ink/[0.12] pt-5 sm:grid-cols-4 md:mt-12">
            {SPECS.map((s) => (
              <div key={s.label}>
                <dt>
                  <HudLabel>{s.label}</HudLabel>
                </dt>
                <dd className="mt-1.5 font-display text-[20px] font-medium tracking-[-0.03em] text-ink tabular-nums md:text-[22px]">
                  {s.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </Frame>
    </section>
  );
}
