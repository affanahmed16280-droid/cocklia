'use client';

import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { CinemaVideo } from '@/components/CinemaVideo';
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
import { scrollState, setLoaded, setUISection } from '@/lib/scrollStore';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const ANDROID_APP_URL =
  'https://drive.google.com/file/d/1_1FYEbZfdNhrjB4bIUlsegvJd4NPCz2w/view?usp=drivesdk';

const SPECS = [
  { label: 'Coverage', value: '360°' },
  { label: 'Response', value: '<1s' },
  { label: 'Alert threshold', value: '95 dB' },
  { label: 'Invasive surgery', value: 'None' },
];

export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollTo } = useSmoothScroll();

  useEffect(() => {
    const t = window.setTimeout(() => setLoaded(true), 650);
    return () => window.clearTimeout(t);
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

      if (scrollState.reducedMotion) return;

      gsap.from('.hero-reveal', {
        yPercent: 105,
        opacity: 0,
        duration: 0.9,
        stagger: 0.08,
        ease: 'power3.out',
        delay: 0.18,
      });

      gsap.from('.hero-fade', {
        y: 16,
        opacity: 0,
        duration: 0.75,
        stagger: 0.06,
        ease: 'power3.out',
        delay: 0.34,
      });

      const mm = gsap.matchMedia();
      mm.add('(min-width: 768px)', () => {
        gsap.to('.hero-video-wrap', {
          scale: 1.1,
          yPercent: 12,
          ease: 'none',
          immediateRender: false,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.5,
          },
        });

        gsap.to('.hero-copy', {
          y: -40,
          opacity: 0.25,
          ease: 'none',
          immediateRender: false,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.5,
          },
        });
      });

      return () => mm.revert();
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      id="hero"
      aria-labelledby="hero-headline"
      className="relative z-10 min-h-[100svh] overflow-hidden bg-canvas"
    >
      {/* Desktop: Full-viewport studio product film behind dark directional readability scrims */}
      <div className="pointer-events-none absolute inset-0 hidden md:block" aria-hidden="true">
        <div className="hero-video-wrap h-full w-full origin-center will-change-transform">
          <CinemaVideo
            src="/assets/video/hero-studio.mp4"
            poster="/assets/video/hero-poster.webp"
            sizes="100vw"
            alt="Cochlea Cap with INMP441 MEMS microphone array and companion haptic wristband in dark studio"
            objectPosition="66% 52%"
            priority
            onReady={() => setLoaded(true)}
            className="h-full w-full"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-canvas via-canvas/75 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-canvas via-canvas/70 to-transparent" />
        <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-canvas/85 to-transparent" />
      </div>

      {/* Main Content Container */}
      <Frame className="relative z-10 flex min-h-[100svh] flex-col justify-between pb-10 pt-20 md:pt-28 lg:pb-12">
        {/* Mobile: Dedicated upper video card stacked cleanly above text with zero overlap */}
        <div className="mb-7 overflow-hidden rounded-2xl border border-ink/10 bg-raised md:hidden">
          <CinemaVideo
            src="/assets/video/hero-studio.mp4"
            poster="/assets/video/hero-poster.webp"
            sizes="(max-width: 767px) 92vw, 100vw"
            alt="Cochlea Cap with INMP441 MEMS microphone array and companion haptic wristband"
            objectPosition="64% 52%"
            priority
            onReady={() => setLoaded(true)}
            className="aspect-[16/10] w-full"
          />
        </div>

        {/* Desktop spacer centers editorial block cleanly beside hardware */}
        <div className="hidden md:block" aria-hidden="true" />

        <div className="hero-copy max-w-[540px] lg:max-w-[580px] will-change-transform">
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

          <p className={`hero-fade mt-5 max-w-[46ch] text-pretty ${bodyL}`}>
            Cochlea Cap detects dangerous sounds above 95 dB and communicates their direction
            through vibration on a wristband — extending visual strength to every direction in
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
        </div>

        <div className="hero-fade mt-10 flex items-end justify-between gap-8 border-t border-ink/10 pt-5 md:mt-12">
          <dl className="grid flex-1 grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4 lg:max-w-[780px]">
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

          <div
            className="pointer-events-none hidden shrink-0 items-center gap-3 md:flex"
            aria-hidden="true"
          >
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink/65">
              Scroll
            </span>
            <div className="relative h-8 w-px overflow-hidden bg-ink/20">
              <div className="absolute inset-0 bg-accent animate-[scroll-cue_2.2s_ease-in-out_infinite]" />
            </div>
          </div>
        </div>
      </Frame>
    </section>
  );
}
