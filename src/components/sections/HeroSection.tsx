'use client';

import React, { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { MagneticButton } from '@/components/MagneticButton';
import { useSmoothScroll } from '@/components/SmoothScrollProvider';
import { ScrollSection } from '@/components/layout/ScrollSection';
import {
  ArrowIcon,
  bodyL,
  buttonGhost,
  buttonPrimary,
  displayXL,
  Frame,
  HudLabel,
} from '@/components/ui/primitives';
import { EXTERNAL_LINKS } from '@/config/assets';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const SPECS = [
  { label: 'Coverage', value: '360°' },
  { label: 'Sound to wrist', value: '< 1 s' },
  { label: 'Trigger', value: '95 dB' },
  { label: 'Surgery', value: 'None' },
];

export interface HeroSectionProps {
  eyebrowSlot?: React.ReactNode;
  headlineSlot?: React.ReactNode;
  actionsSlot?: React.ReactNode;
  metricsSlot?: React.ReactNode;
}

export function HeroSection({ eyebrowSlot, headlineSlot, actionsSlot, metricsSlot }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollTo, reducedMotion } = useSmoothScroll();

  useGSAP(
    () => {
      if (!sectionRef.current || reducedMotion) return;

      const tl = gsap.timeline({ delay: 0.5, defaults: { ease: 'expo.out' } });
      tl.from('.hero-line', { yPercent: 110, duration: 1.4, stagger: 0.09 })
        .from('.hero-fade', { y: 16, opacity: 0, duration: 1.1, stagger: 0.07 }, '-=1.0')
        .from('.hero-rule', { scaleX: 0, transformOrigin: 'left center', duration: 1.4 }, '-=1.1');

      // Quiet exit: copy drifts up and dims as the camera dollies in
      gsap.to('.hero-copy', {
        yPercent: -12,
        opacity: 0.15,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });
    },
    { scope: sectionRef, dependencies: [reducedMotion], revertOnUpdate: true }
  );

  return (
    <ScrollSection
      ref={sectionRef}
      sectionId="hero"
      ariaLabelledBy="hero-headline"
      className="relative z-10 flex min-h-[100svh] flex-col justify-end pb-8 pt-[52svh] md:pb-12 md:pt-32"
    >
      <Frame className="hero-copy">
        <div className="max-w-[880px]">
          {eyebrowSlot ?? (
            <p className="hero-fade mb-8 font-mono text-[11px] uppercase tracking-hud text-ink/45">
              Directional haptic alert system
            </p>
          )}

          {headlineSlot ?? (
            <>
              <h1 id="hero-headline" className={displayXL}>
                <span className="reveal-mask">
                  <span className="reveal-line hero-line">Feel where</span>
                </span>
                <span className="reveal-mask">
                  <span className="reveal-line hero-line">
                    danger <span className="text-ink/35">comes from.</span>
                  </span>
                </span>
              </h1>

              <p className={`hero-fade mt-8 max-w-[46ch] text-pretty ${bodyL}`}>
                Cochlea Cap detects dangerous sounds and tells you their direction through vibration on
                your wrist. Full 360° awareness for deaf people — in under a second, without surgery.
              </p>
            </>
          )}

          {actionsSlot ?? (
            <div className="hero-fade mt-10 flex flex-wrap items-center gap-3">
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
                href={EXTERNAL_LINKS.androidApp}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonGhost}
              >
                Android app
                <ArrowIcon direction="up-right" />
              </MagneticButton>
            </div>
          )}
        </div>

        {metricsSlot ?? (
          <div className="mt-16 md:mt-24">
            <div className="hero-rule h-px w-full bg-ink/[0.12]" />
            <dl className="grid grid-cols-2 gap-y-6 pt-5 sm:grid-cols-4">
              {SPECS.map((s) => (
                <div key={s.label} className="hero-fade">
                  <dt>
                    <HudLabel>{s.label}</HudLabel>
                  </dt>
                  <dd className="mt-2 font-display text-[22px] font-medium tracking-[-0.03em] text-ink tabular-nums md:text-[26px]">
                    {s.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </Frame>
    </ScrollSection>
  );
}
