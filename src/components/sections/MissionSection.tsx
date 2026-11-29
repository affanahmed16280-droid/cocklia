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
  displayXL,
  Frame,
  SectionLabel,
} from '@/components/ui/primitives';
import { scrollState, setInspectMode, setUISection, subscribeUI } from '@/lib/scrollStore';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const ANDROID_APP_URL =
  'https://drive.google.com/file/d/1_1FYEbZfdNhrjB4bIUlsegvJd4NPCz2w/view?usp=drivesdk';

const FOOTER_LINKS = [
  { href: '#problem', label: 'The Problem' },
  { href: '#how-it-works', label: 'How It Works' },
  { href: '#research', label: 'Research' },
  { href: '#engineering', label: 'Engineering' },
  { href: '#roadmap', label: 'Roadmap' },
];

export function MissionSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [inspectMode, setLocalInspect] = useState(false);
  const { scrollTo } = useSmoothScroll();

  useEffect(() => {
    return subscribeUI((ui) => setLocalInspect(ui.inspectMode));
  }, []);

  useGSAP(
    () => {
      if (!sectionRef.current) return;

      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top center',
        end: 'bottom bottom',
        onEnter: () => setUISection(6),
        onEnterBack: () => setUISection(6),
      });

      if (scrollState.reducedMotion) return;

      gsap.from('.mis-line', {
        yPercent: 105,
        opacity: 0,
        duration: 1.0,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 74%',
          once: true,
        },
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      id="mission"
      aria-labelledby="mission-heading"
      className="relative z-10 flex min-h-[100svh] flex-col justify-between border-t border-ink/10 pt-24"
    >
      <Frame className="my-auto py-16">
        <div className="max-w-[740px]">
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

            <button
              type="button"
              onClick={() => setInspectMode(!inspectMode)}
              aria-pressed={inspectMode}
              className={buttonText}
            >
              {inspectMode ? 'Exit 3D Inspect' : 'Inspect Hardware in 3D'}
            </button>
          </div>
        </div>
      </Frame>

      {/* Clean Architectural Footer */}
      <footer className="border-t border-ink/10 bg-canvas py-8">
        <Frame className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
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
            className="flex flex-wrap gap-x-7 gap-y-2 text-[13px] font-medium text-ink/55"
            aria-label="Footer navigation"
          >
            {FOOTER_LINKS.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={(e) => {
                  e.preventDefault();
                  setInspectMode(false);
                  scrollTo(l.href);
                }}
                className="transition-colors hover:text-pure"
              >
                {l.label}
              </a>
            ))}
            <a href="/login.html" className="text-pure transition-colors hover:text-accent">
              Access Dashboard
            </a>
          </nav>

          <p className="text-[12.5px] text-ink/45">
            &copy; {new Date().getFullYear()} Cochlea Cap · Engineered and tested in Dhaka
          </p>
        </Frame>
      </footer>
    </section>
  );
}
