'use client';

import React, { useEffect, useRef, useState } from 'react';
import { LiveDot } from '@/components/ui/primitives';
import { useSmoothScroll } from './SmoothScrollProvider';
import { scrollState, setMotionPaused, subscribeUI } from '@/lib/scrollStore';

const SECTIONS = [
  { id: '#hero', num: '01', label: 'Overview', nav: false },
  { id: '#problem', num: '02', label: 'The Problem', nav: true },
  { id: '#how-it-works', num: '03', label: 'How It Works', nav: true },
  { id: '#research', num: '04', label: 'Research', nav: true },
  { id: '#engineering', num: '05', label: 'Engineering', nav: true },
  { id: '#app', num: '06', label: 'Companion App', nav: false },
  { id: '#roadmap', num: '07', label: 'Roadmap', nav: true },
  { id: '#mission', num: '08', label: 'Mission', nav: false },
];

export function QuietHud() {
  const { scrollTo } = useSmoothScroll();
  const railRef = useRef<HTMLDivElement>(null);
  const [activeSection, setActiveSection] = useState(0);
  const [motionPaused, setPausedState] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const unsub = subscribeUI((ui) => {
      setActiveSection(ui.section);
      setPausedState(ui.motionPaused);
    });

    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      if (railRef.current) {
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const p = scrollState.progress > 0 ? scrollState.progress : window.scrollY / maxScroll;
        railRef.current.style.transform = `scaleY(${Math.max(0, Math.min(1, p))})`;
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);

    return () => {
      unsub();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = menuOpen ? 'hidden' : '';
    return () => {
      document.documentElement.style.overflow = '';
    };
  }, [menuOpen]);

  const handleLink = (e: React.MouseEvent, target: string) => {
    e.preventDefault();
    setMenuOpen(false);
    scrollTo(target);
  };

  const currentMeta = SECTIONS[activeSection] ?? SECTIONS[0];

  return (
    <>
      {/* Minimal Top Navigation */}
      <header
        className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300 ${
          scrolled || menuOpen ? 'border-ink/10 bg-canvas' : 'border-transparent bg-transparent'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-frame items-center justify-between gap-4 px-5 sm:px-8 lg:px-14">
          <a
            href="#hero"
            onClick={(e) => handleLink(e, '#hero')}
            className="flex shrink-0 items-center gap-3 whitespace-nowrap"
            aria-label="Cochlea Cap — back to top"
          >
            <img
              src="/assets/logo.png"
              alt="Cochlea Cap"
              width={24}
              height={24}
              className="h-6 w-6 rounded-full object-cover"
            />
            <span className="font-display text-[15px] font-medium tracking-[-0.02em] text-pure">
              Cochlea Cap
            </span>
          </a>

          <nav className="hidden items-center gap-6 xl:gap-7 lg:flex" aria-label="Primary navigation">
            {SECTIONS.filter((s) => s.nav).map((s) => {
              const sectionIdx = SECTIONS.findIndex((item) => item.id === s.id);
              const isActive = activeSection === sectionIdx;
              return (
                <a
                  key={s.id}
                  href={s.id}
                  onClick={(e) => handleLink(e, s.id)}
                  aria-current={isActive ? 'true' : undefined}
                  className={`whitespace-nowrap text-[13px] font-medium tracking-[-0.01em] transition-colors duration-300 ${
                    isActive ? 'text-pure' : 'text-ink/55 hover:text-pure'
                  }`}
                >
                  {s.label}
                </a>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMotionPaused(!motionPaused)}
              aria-pressed={motionPaused}
              aria-label={motionPaused ? 'Resume motion and videos' : 'Pause motion and videos'}
              className="hidden h-9 items-center gap-2 whitespace-nowrap rounded-full border border-ink/15 px-3 text-[12px] font-medium tracking-[-0.01em] text-ink/75 transition-colors duration-300 hover:border-ink/40 hover:text-pure sm:inline-flex"
            >
              <LiveDot active={!motionPaused} />
              <span>{motionPaused ? 'Paused' : 'Motion'}</span>
            </button>

            <a
              href="/login.html"
              className="hidden h-9 items-center whitespace-nowrap rounded-full border border-ink/15 px-4 text-[12.5px] font-medium tracking-[-0.01em] text-ink/85 transition-colors duration-300 hover:border-accent/60 hover:text-pure sm:inline-flex"
            >
              Access Dashboard
            </a>

            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="flex h-10 w-10 flex-col items-center justify-center gap-[5px] lg:hidden"
            >
              <span
                className={`h-px w-5 bg-pure transition-transform duration-300 ease-quiet ${
                  menuOpen ? 'translate-y-[3px] rotate-45' : ''
                }`}
              />
              <span
                className={`h-px w-5 bg-pure transition-transform duration-300 ease-quiet ${
                  menuOpen ? '-translate-y-[3px] -rotate-45' : ''
                }`}
              />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Nav Drawer */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-40 flex flex-col justify-between overflow-y-auto bg-canvas px-5 pb-8 pt-20 sm:px-8 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <nav className="flex flex-col border-t border-ink/10">
            {SECTIONS.map((s) => (
              <a
                key={s.id}
                href={s.id}
                onClick={(e) => handleLink(e, s.id)}
                className="flex items-baseline justify-between border-b border-ink/10 py-3.5"
              >
                <span className="font-display text-[22px] font-medium tracking-display text-pure">
                  {s.label}
                </span>
                <span className="font-mono text-[11px] tabular-nums text-ink/40">{s.num}</span>
              </a>
            ))}
          </nav>

          <div className="mt-6 flex flex-col gap-3">
            <button
              type="button"
              onClick={() => setMotionPaused(!motionPaused)}
              aria-pressed={motionPaused}
              className="flex h-11 w-full items-center justify-between rounded-full border border-ink/15 px-5 text-[13px] font-medium text-ink/85"
            >
              <span>{motionPaused ? 'Motion & video paused' : 'Motion & video active'}</span>
              <span className="flex items-center gap-2 font-mono text-[11px] text-ink/70">
                <LiveDot active={!motionPaused} />
                {motionPaused ? 'Resume' : 'Pause'}
              </span>
            </button>
            <a
              href="/login.html"
              className="flex h-12 w-full items-center justify-center rounded-full bg-pure text-[13px] font-medium text-canvas"
            >
              Access Dashboard
            </a>
          </div>
        </div>
      )}

      {/* Quiet Right-Edge Index Rail (Desktop) */}
      <aside
        className="pointer-events-none fixed right-5 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-center gap-4 lg:right-8 lg:flex"
        aria-hidden="true"
      >
        <span className="font-mono text-[10.5px] tabular-nums text-ink/80">{currentMeta.num}</span>
        <div className="relative h-28 w-px overflow-hidden bg-ink/10">
          <div
            ref={railRef}
            className="absolute inset-0 origin-top bg-accent"
            style={{ transform: 'scaleY(0)' }}
          />
        </div>
        <span className="font-mono text-[10px] tracking-[0.14em] uppercase [writing-mode:vertical-rl] text-ink/45">
          {currentMeta.label}
        </span>
      </aside>
    </>
  );
}
