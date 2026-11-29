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
  buttonText,
  displayXL,
  Frame,
  HudLabel,
  SectionLabel,
} from '@/components/ui/primitives';
import { scrollState, setUISection } from '@/lib/scrollStore';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const ANDROID_APP_URL =
  'https://drive.google.com/file/d/1_1FYEbZfdNhrjB4bIUlsegvJd4NPCz2w/view?usp=drivesdk';

const SPECS = [
  { label: 'Coverage', value: '360°' },
  { label: 'Response', value: '< 1 s' },
  { label: 'Alert threshold', value: '95 dB' },
  { label: 'Invasive surgery', value: 'None' },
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
        duration: 1.0,
        stagger: 0.08,
        ease: 'power3.out',
        delay: 0.25,
      });

      gsap.from('.hero-fade', {
        y: 20,
        opacity: 0,
        duration: 0.85,
        stagger: 0.07,
        ease: 'power3.out',
        delay: 0.45,
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      id="hero"
      aria-labelledby="hero-headline"
      className="relative z-10 flex min-h-[100svh] flex-col justify-end bg-gradient-to-t from-canvas via-canvas/85 to-transparent pb-8 pt-[42svh] md:justify-center md:bg-none md:pb-12 md:pt-24"
    >
      <Frame>
        <div className="max-w-[580px] lg:max-w-[640px]">
          <SectionLabel className="hero-fade mb-5">
            Directional haptic awareness
          </SectionLabel>

          <h1 id="hero-headline" className={displayXL}>
            <span className="reveal-mask">
              <span className="reveal-line hero-reveal">360° awareness,</span>
            </span>
            <span className="reveal-mask">
              <span className="reveal-line hero-reveal">through touch.</span>
            </span>
          </h1>

          <p className={`hero-fade mt-6 max-w-[46ch] text-pretty ${bodyL}`}>
            Cochlea Cap detects dangerous sounds above 95 dB and communicates their direction
            through vibration on a wristband — extending visual strengths to every direction in
            under a second, without surgery.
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
              See How It Works
              <ArrowIcon direction="down" />
            </MagneticButton>

            <MagneticButton href="/login.html" className={buttonGhost}>
              Access Dashboard
            </MagneticButton>

            <a
              href={ANDROID_APP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonText}
            >
              Android App
              <ArrowIcon direction="up-right" />
            </a>
          </div>

          <dl className="hero-fade mt-10 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-ink/10 pt-5 sm:grid-cols-4 md:mt-12">
            {SPECS.map((s) => (
              <div key={s.label}>
                <dt>
                  <HudLabel>{s.label}</HudLabel>
                </dt>
                <dd className="mt-1.5 font-display text-[20px] font-medium tracking-[-0.03em] text-pure tabular-nums md:text-[22px]">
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
