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
  displayXL,
  Eyebrow,
  Frame,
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
      className="relative z-10 flex min-h-[100svh] flex-col justify-between border-t border-ink/[0.08] pt-28"
    >
      <Frame className="my-auto py-16">
        <div className="max-w-[780px]">
          <Eyebrow index="07" label="Mission" className="mb-8" />
          <h2 id="mission-heading" className={displayXL}>
            <span className="reveal-mask">
              <span className="reveal-line mis-line">No surgery.</span>
            </span>
            <span className="reveal-mask">
              <span className="reveal-line mis-line">No impossible price.</span>
            </span>
            <span className="reveal-mask">
              <span className="reveal-line mis-line text-ink/35">Just awareness.</span>
            </span>
          </h2>

          <p className={`mt-8 max-w-[46ch] ${bodyL}`}>
            Engineered in Dhaka for the people who need it most — so that walking down a street is
            never a matter of luck.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-3">
            <MagneticButton href="/login.html" className={buttonPrimary}>
              Open dashboard
              <ArrowIcon />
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

            <button
              type="button"
              onClick={() => setInspectMode(!inspectMode)}
              aria-pressed={inspectMode}
              className="inline-flex h-12 items-center px-4 font-mono text-[11px] uppercase tracking-[0.16em] text-ink/55 underline decoration-ink/20 underline-offset-[6px] transition-colors hover:text-ink hover:decoration-ink/60"
            >
              {inspectMode ? 'Exit 3D' : 'Inspect in 3D'}
            </button>
          </div>
        </div>
      </Frame>

      {/* Minimal Architectural Footer */}
      <footer className="border-t border-ink/[0.08] bg-canvas/90 py-8 backdrop-blur-md">
        <Frame className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <img
              src="/assets/logo.png"
              alt="Cochlea Cap"
              width={20}
              height={20}
              className="h-5 w-5 rounded-full object-cover"
            />
            <span className="font-display text-[14px] font-medium tracking-[-0.02em] text-ink">
              Cochlea Cap
            </span>
          </div>

          <nav
            className="flex flex-wrap gap-x-7 gap-y-2 font-mono text-[10.5px] uppercase tracking-hud text-ink/45"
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
                className="transition-colors hover:text-ink"
              >
                {l.label}
              </a>
            ))}
            <a href="/login.html" className="text-accent transition-colors hover:text-ink">
              Dashboard
            </a>
          </nav>

          <p className="font-mono text-[10.5px] uppercase tracking-hud text-ink/35">
            &copy; {new Date().getFullYear()} · Engineered in Dhaka
          </p>
        </Frame>
      </footer>
    </section>
  );
}
