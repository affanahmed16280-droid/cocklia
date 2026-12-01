'use client';

import React, { useRef } from 'react';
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
  displayXL,
  Frame,
  SectionLabel,
} from '@/components/ui/primitives';
import { scrollState, setUISection } from '@/lib/scrollStore';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const ANDROID_APP_URL =
  'https://drive.google.com/file/d/1_1FYEbZfdNhrjB4bIUlsegvJd4NPCz2w/view?usp=drivesdk';

const FOOTER_LINKS = [
  { href: '#problem', label: 'The Problem' },
  { href: '#how-it-works', label: 'How It Works' },
  { href: '#research', label: 'Research' },
  { href: '#engineering', label: 'Engineering' },
  { href: '#app', label: 'App' },
  { href: '#roadmap', label: 'Roadmap' },
];

export function MissionSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollTo } = useSmoothScroll();

  useGSAP(
    () => {
      if (!sectionRef.current) return;

      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top center',
        end: 'bottom bottom',
        onEnter: () => setUISection(7),
        onEnterBack: () => setUISection(7),
      });

      if (scrollState.reducedMotion) return;

      gsap.from('.mis-line', {
        yPercent: 105,
        opacity: 0,
        duration: 0.95,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 74%',
          once: true,
        },
      });

      gsap.fromTo(
        '.mis-video-wrap',
        { scale: 1.09 },
        {
          scale: 1.0,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top bottom',
            end: 'bottom bottom',
            scrub: 0.5,
          },
        }
      );
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      id="mission"
      aria-labelledby="mission-heading"
      className="relative z-10 flex min-h-[100svh] flex-col justify-between overflow-hidden border-t border-ink/10 bg-canvas"
    >
      {/* Desktop full-bleed studio overview film behind dark directional gradient */}
      <div className="pointer-events-none absolute inset-0 hidden md:block" aria-hidden="true">
        <div className="mis-video-wrap h-full w-full origin-center will-change-transform">
          <CinemaVideo
            src="/assets/video/overview-system.mp4"
            poster="/assets/video/overview-poster.webp"
            alt="Cochlea Cap and haptic wristband system resting in matte charcoal studio lighting"
            objectPosition="68% 54%"
            className="h-full w-full"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-canvas via-canvas/80 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-canvas via-canvas/75 to-transparent" />
        <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-canvas/85 to-transparent" />
      </div>

      <Frame className="relative z-10 my-auto py-16 md:py-24">
        {/* Mobile upper system video above closing statement */}
        <div className="mb-8 overflow-hidden rounded-2xl border border-ink/10 bg-raised md:hidden">
          <CinemaVideo
            src="/assets/video/overview-system.mp4"
            poster="/assets/video/overview-poster.webp"
            alt="Cochlea Cap and haptic wristband system overview"
            objectPosition="64% 52%"
            className="aspect-[16/10] w-full"
          />
        </div>

        <div className="max-w-[680px]">
          <SectionLabel className="mb-6">Mission</SectionLabel>
          <h2 id="mission-heading" className={displayXL}>
            <span className="reveal-mask">
              <span className="reveal-line mis-line">Awareness should</span>
            </span>
            <span className="reveal-mask">
              <span className="reveal-line mis-line">never require surgery.</span>
            </span>
          </h2>

          <p className={`mt-8 max-w-[48ch] ${bodyL}`}>
            Engineered and tested in Dhaka to extend what deaf people already see into every
            direction — quietly, reliably, and within reach.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-3">
            <MagneticButton href="/login.html" className={buttonPrimary}>
              Access Dashboard
              <ArrowIcon />
            </MagneticButton>

            <MagneticButton
              href={ANDROID_APP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonGhost}
            >
              Android App
              <ArrowIcon direction="up-right" />
            </MagneticButton>
          </div>
        </div>
      </Frame>

      {/* Clean Architectural Footer */}
      <footer className="relative z-10 border-t border-ink/10 bg-canvas py-8">
        <Frame className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="flex shrink-0 items-center gap-3 whitespace-nowrap">
            <img
              src="/assets/logo.png"
              alt="Cochlea Cap"
              width={20}
              height={20}
              className="h-5 w-5 rounded-full object-cover"
            />
            <span className="font-display text-[14px] font-medium tracking-[-0.02em] text-pure">
              Cochlea Cap
            </span>
          </div>

          <nav
            className="flex flex-wrap gap-x-5 gap-y-2 text-[12.5px] font-medium text-ink/55"
            aria-label="Footer navigation"
          >
            {FOOTER_LINKS.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={(e) => {
                  e.preventDefault();
                  scrollTo(l.href);
                }}
                className="whitespace-nowrap transition-colors hover:text-pure"
              >
                {l.label}
              </a>
            ))}
            <a
              href="/login.html"
              className="whitespace-nowrap text-pure transition-colors hover:text-accent"
            >
              Access Dashboard
            </a>
          </nav>

          <p className="shrink-0 whitespace-nowrap text-[12px] text-ink/45">
            &copy; {new Date().getFullYear()} Cochlea Cap · Engineered and tested in Dhaka
          </p>
        </Frame>
      </footer>
    </section>
  );
}
