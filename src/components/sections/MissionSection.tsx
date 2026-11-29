'use client';

import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { MagneticButton } from '@/components/MagneticButton';
import { ScrollSection } from '@/components/layout/ScrollSection';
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
import { EXTERNAL_LINKS, PRODUCT_ASSETS } from '@/config/assets';
import { SECTION_BY_ID, SECTIONS } from '@/config/sections';
import { setInspectMode, subscribeUI } from '@/lib/scrollStore';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export interface MissionSectionProps {
  headerSlot?: React.ReactNode;
  actionsSlot?: React.ReactNode;
  footerSlot?: React.ReactNode;
}

export function MissionSection({ headerSlot, actionsSlot, footerSlot }: MissionSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [inspectMode, setLocalInspect] = useState(false);
  const [webglFallback, setLocalWebglFallback] = useState(false);
  const { scrollTo, reducedMotion } = useSmoothScroll();
  const meta = SECTION_BY_ID.mission;

  useEffect(
    () =>
      subscribeUI((ui) => {
        setLocalInspect(ui.inspectMode);
        setLocalWebglFallback(ui.webglFallback);
      }),
    []
  );

  useGSAP(
    () => {
      if (!sectionRef.current || reducedMotion) return;
      gsap.from('.mis-line', {
        yPercent: 110,
        duration: 1.4,
        stagger: 0.1,
        ease: 'expo.out',
        scrollTrigger: { trigger: sectionRef.current, start: 'top 65%', once: true },
      });
      gsap.from('.mis-fade', {
        y: 20,
        opacity: 0,
        duration: 1.2,
        stagger: 0.08,
        ease: 'expo.out',
        scrollTrigger: { trigger: sectionRef.current, start: 'top 55%', once: true },
      });
    },
    { scope: sectionRef, dependencies: [reducedMotion], revertOnUpdate: true }
  );

  return (
    <ScrollSection
      ref={sectionRef}
      sectionId="mission"
      ariaLabelledBy="mission-heading"
      className="relative z-10 flex min-h-[100svh] flex-col justify-between pt-32"
    >
      <Frame className="my-auto py-20">
        {headerSlot ?? (
          <div className="max-w-[980px]">
            <Eyebrow index={meta.num} label="Mission" className="mis-fade mb-10" />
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
            <p className={`mis-fade mt-10 max-w-[46ch] ${bodyL}`}>
              Engineered in Dhaka for the people who need it most — so that walking down a street is
              never a matter of luck.
            </p>
          </div>
        )}

        {actionsSlot ?? (
          <div className="mis-fade mt-12 flex flex-wrap items-center gap-3">
            <MagneticButton href={EXTERNAL_LINKS.dashboardLogin} className={buttonPrimary}>
              Open dashboard
              <ArrowIcon />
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
            {!webglFallback && (
              <button
                type="button"
                onClick={() => setInspectMode(!inspectMode)}
                aria-pressed={inspectMode}
                className="inline-flex h-12 items-center px-4 font-mono text-[11px] uppercase tracking-[0.16em] text-ink/50 underline decoration-ink/20 underline-offset-[6px] transition-colors hover:text-ink hover:decoration-ink/60"
              >
                {inspectMode ? 'Exit 3D' : 'Inspect in 3D'}
              </button>
            )}
          </div>
        )}
      </Frame>

      {footerSlot ?? (
        <footer className="relative bg-canvas">
          <Frame>
            <div className="h-px w-full bg-ink/[0.08]" />
            <div className="flex flex-col gap-8 py-10 md:flex-row md:items-center md:justify-between">
              <div className="flex items-center gap-3">
                <img
                  src={PRODUCT_ASSETS.logo.src}
                  alt=""
                  width={20}
                  height={20}
                  className="h-5 w-5 rounded-full object-cover"
                />
                <span className="font-display text-[14px] font-medium tracking-[-0.02em] text-ink">
                  Cochlea Cap
                </span>
              </div>
              <nav
                aria-label="Footer"
                className="flex flex-wrap gap-x-7 gap-y-3 font-mono text-[10.5px] uppercase tracking-hud text-ink/40"
              >
                {SECTIONS.filter((s) => s.showInTopNav).map((s) => (
                  <a
                    key={s.id}
                    href={s.href}
                    onClick={(e) => {
                      e.preventDefault();
                      setInspectMode(false);
                      scrollTo(s.href);
                    }}
                    className="transition-colors hover:text-ink"
                  >
                    {s.label}
                  </a>
                ))}
                <a href={EXTERNAL_LINKS.dashboardLogin} className="transition-colors hover:text-ink">
                  Dashboard
                </a>
              </nav>
              <p className="font-mono text-[10.5px] uppercase tracking-hud text-ink/30">
                © {new Date().getFullYear()} · Engineered in Dhaka
              </p>
            </div>
          </Frame>
        </footer>
      )}
    </ScrollSection>
  );
}
