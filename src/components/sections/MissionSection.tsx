'use client';

import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { MagneticButton } from '@/components/MagneticButton';
import { scrollState, setInspectMode, setUISection, subscribeUI } from '@/lib/scrollStore';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const ANDROID_APP_URL =
  'https://drive.google.com/file/d/1_1FYEbZfdNhrjB4bIUlsegvJd4NPCz2w/view?usp=drivesdk';

export function MissionSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [inspectMode, setLocalInspect] = useState(false);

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
      className="relative z-10 flex min-h-[100svh] flex-col justify-between border-t border-[#0F1714]/[0.10] pt-28"
    >
      <div className="mx-auto my-auto w-full max-w-[1380px] px-5 py-16 md:px-10">
        <div className="max-w-[680px]">
          <p className="mb-5 font-mono text-[11px] uppercase tracking-[0.2em] text-[#138A72]">
            06 / Mission
          </p>
          <h2
            id="mission-heading"
            className="font-display text-[clamp(2.3rem,5.2vw,4.5rem)] font-semibold leading-[0.99] tracking-[-0.045em] text-[#0F1714]"
          >
            <span className="reveal-mask">
              <span className="reveal-line mis-line">No surgical risks.</span>
            </span>
            <span className="reveal-mask">
              <span className="reveal-line mis-line">No unaffordable price tags.</span>
            </span>
            <span className="reveal-mask">
              <span className="reveal-line mis-line text-[#138A72]">
                Uncompromised safety.
              </span>
            </span>
          </h2>

          <p className="mt-7 max-w-[50ch] text-base leading-relaxed text-[#4A5A54] md:text-[17px]">
            Engineered in Dhaka, tested on some of the world&apos;s most demanding streets, and
            designed for the communities who need it most — delivering uncompromised safety and
            independent mobility.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3.5">
            <MagneticButton
              href="/login.html"
              className="h-12 gap-2.5 bg-[#138A72] px-6 font-mono text-xs font-medium uppercase tracking-[0.16em] text-white hover:bg-[#0F382C]"
            >
              Access Dashboard
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path
                  d="M3 8h10M9 4l4 4-4 4"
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
              className="h-12 border border-[#0F1714]/[0.18] bg-white/85 px-6 font-mono text-xs uppercase tracking-[0.16em] text-[#0F1714] hover:border-[#138A72] hover:text-[#138A72]"
            >
              Download Android App
            </MagneticButton>

            <button
              type="button"
              onClick={() => setInspectMode(!inspectMode)}
              className={`h-12 border px-5 font-mono text-xs uppercase tracking-[0.16em] transition-colors ${
                inspectMode
                  ? 'border-[#138A72] bg-[#138A72]/10 text-[#138A72]'
                  : 'border-[#0F1714]/[0.16] bg-white/80 text-[#4A5A54] hover:border-[#0F1714]/40 hover:text-[#0F1714]'
              }`}
            >
              {inspectMode ? 'Exit 3D Inspect' : 'Inspect 3D Hardware'}
            </button>
          </div>
        </div>
      </div>

      {/* Minimal Architectural Footer */}
      <footer className="border-t border-[#0F1714]/[0.10] bg-[#F5F7F6]/95 py-8 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1380px] flex-col justify-between gap-5 px-5 sm:flex-row sm:items-center md:px-10">
          <div className="flex items-center gap-3">
            <img
              src="/assets/logo.png"
              alt="Cochlea Cap"
              width={24}
              height={24}
              className="h-6 w-6 rounded-full object-cover"
            />
            <span className="font-display text-sm font-medium text-[#0F1714]">Cochlea Cap</span>
          </div>

          <nav
            className="flex flex-wrap gap-x-6 gap-y-2 font-mono text-[11px] uppercase tracking-[0.15em] text-[#5E7069]"
            aria-label="Footer navigation"
          >
            <a href="#problem" className="hover:text-[#0F1714]">
              Problem
            </a>
            <a href="#how-it-works" className="hover:text-[#0F1714]">
              How It Works
            </a>
            <a href="#research" className="hover:text-[#0F1714]">
              Research
            </a>
            <a href="#engineering" className="hover:text-[#0F1714]">
              Engineering
            </a>
            <a href="#roadmap" className="hover:text-[#0F1714]">
              Roadmap
            </a>
            <a href="/login.html" className="text-[#138A72] hover:text-[#0F382C]">
              Dashboard
            </a>
          </nav>

          <p className="font-mono text-[11px] text-[#5E7069]">
            &copy; {new Date().getFullYear()} Cochlea Cap · Engineered &amp; tested in Dhaka.
          </p>
        </div>
      </footer>
    </section>
  );
}
