'use client';

import React, { useEffect, useRef, useState } from 'react';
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
  displayL,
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
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    setReduced(scrollState.reducedMotion);
  }, []);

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

      if (scrollState.reducedMotion) {
        scrollState.heroProgress = 0;
        return;
      }

      gsap.from('.hero-reveal', {
        yPercent: 105,
        opacity: 0,
        duration: 0.95,
        stagger: 0.08,
        ease: 'power3.out',
        delay: 0.25,
      });

      gsap.from('.hero-fade', {
        y: 18,
        opacity: 0,
        duration: 0.8,
        stagger: 0.07,
        ease: 'power3.out',
        delay: 0.45,
      });

      // Continuous Hero scroll scrub (frames 1 -> 60) + 3 floating editorial beats
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.35,
          onUpdate: (self) => {
            scrollState.heroProgress = self.progress;
          },
        },
      });

      tl.set('.hero-beat-1', { autoAlpha: 0, y: 26 })
        .set('.hero-beat-2', { autoAlpha: 0, y: 26 })
        .to('.hero-beat-0', { autoAlpha: 0, y: -28, duration: 0.14, ease: 'power2.in' }, 0.26)
        .to('.hero-beat-1', { autoAlpha: 1, y: 0, duration: 0.1, ease: 'power2.out' }, 0.38)
        .to('.hero-beat-1', { autoAlpha: 0, y: -24, duration: 0.1, ease: 'power2.in' }, 0.62)
        .to('.hero-beat-2', { autoAlpha: 1, y: 0, duration: 0.1, ease: 'power2.out' }, 0.72)
        .to({}, { duration: 0.18 });
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      id="hero"
      aria-labelledby="hero-headline"
      className={`relative z-10 ${reduced ? 'min-h-[100svh]' : 'h-[260vh]'}`}
    >
      <div
        className={`${
          reduced ? 'relative min-h-[100svh]' : 'sticky top-0 h-[100svh]'
        } flex flex-col justify-end overflow-hidden pb-8 pt-[42svh] md:justify-center md:pb-10 md:pt-20`}
      >
        <Frame className="relative">
          {/* Beat 0: Establishing Title, CTAs & Core Specs */}
          <div className="hero-beat-0 max-w-[560px] lg:max-w-[610px]">
            <SectionLabel className="hero-fade mb-4 md:mb-5">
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

            <p className={`hero-fade mt-5 max-w-[45ch] text-pretty ${bodyL}`}>
              Cochlea Cap detects dangerous sounds above 95 dB and communicates their direction
              through vibration on a wristband — extending visual strengths to every direction in
              under a second, without surgery.
            </p>

            <div className="hero-fade mt-7 flex flex-wrap items-center gap-3">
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

            <dl className="hero-fade mt-8 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-ink/10 pt-5 sm:grid-cols-4 md:mt-10">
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

          {/* Beat 1 (scrubbed): INMP441 MEMS push-in */}
          {!reduced && (
            <div
              className="hero-beat-1 pointer-events-none invisible absolute inset-x-5 bottom-0 max-w-[490px] sm:inset-x-8 md:inset-x-auto md:bottom-auto md:top-1/2 md:-translate-y-1/2"
              aria-hidden="true"
            >
              <SectionLabel className="mb-4">Built to wear every day</SectionLabel>
              <p className={displayL}>Four MEMS microphones. Zero surgery.</p>
              <p className={`mt-5 max-w-[42ch] ${bodyL}`}>
                INMP441 sensors sit flush around the cap to listen continuously and wake when
                street hazards cross 95 dB.
              </p>
            </div>
          )}

          {/* Beat 2 (scrubbed): On-device TinyML macro */}
          {!reduced && (
            <div
              className="hero-beat-2 pointer-events-none invisible absolute inset-x-5 bottom-0 max-w-[490px] sm:inset-x-8 md:inset-x-auto md:bottom-auto md:top-1/2 md:-translate-y-1/2"
              aria-hidden="true"
            >
              <SectionLabel className="mb-4">Computed on the cap</SectionLabel>
              <p className={displayL}>On-device TinyML. Under one second.</p>
              <p className={`mt-5 max-w-[42ch] ${bodyL}`}>
                Arrival timing across the microphone array is processed locally inside the temple
                enclosure and sent straight to your wrist.
              </p>
            </div>
          )}
        </Frame>
      </div>
    </section>
  );
}
