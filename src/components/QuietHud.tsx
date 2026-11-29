'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useSmoothScroll } from './SmoothScrollProvider';
import {
  scrollState,
  setInspectExploded,
  setInspectMode,
  subscribeUI,
} from '@/lib/scrollStore';

const SECTIONS = [
  { id: '#hero', num: '01', label: 'Overview' },
  { id: '#problem', num: '02', label: 'The Problem' },
  { id: '#how-it-works', num: '03', label: 'How It Works' },
  { id: '#research', num: '04', label: 'Research' },
  { id: '#engineering', num: '05', label: 'Engineering' },
  { id: '#roadmap', num: '06', label: 'Roadmap' },
  { id: '#mission', num: '07', label: 'Mission' },
];

export function QuietHud() {
  const { scrollTo } = useSmoothScroll();
  const railRef = useRef<HTMLDivElement>(null);
  const [activeSection, setActiveSection] = useState(0);
  const [inspectMode, setLocalInspect] = useState(false);
  const [inspectExploded, setLocalExploded] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const unsub = subscribeUI((ui) => {
      setActiveSection(ui.section);
      setLocalInspect(ui.inspectMode);
      setLocalExploded(ui.inspectExploded);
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
        setInspectMode(false);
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
    setInspectMode(false);
    scrollTo(target);
  };

  const currentMeta = SECTIONS[activeSection] ?? SECTIONS[0];

  return (
    <>
      {/* Minimal Top Navigation */}
      <header
        className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300 ${
          scrolled || menuOpen || inspectMode
            ? 'border-ink/10 bg-canvas/95'
            : 'border-transparent bg-transparent'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-frame items-center justify-between px-5 sm:px-8 lg:px-14">
          <a
            href="#hero"
            onClick={(e) => handleLink(e, '#hero')}
            className="flex items-center gap-3"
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

          <nav className="hidden items-center gap-7 lg:flex" aria-label="Primary navigation">
            {SECTIONS.slice(1, 6).map((s, idx) => {
              const isActive = activeSection === idx + 1;
              return (
                <a
                  key={s.id}
                  href={s.id}
                  onClick={(e) => handleLink(e, s.id)}
                  aria-current={isActive ? 'true' : undefined}
                  className={`text-[13px] font-medium tracking-[-0.01em] transition-colors duration-300 ${
                    isActive ? 'text-pure' : 'text-ink/55 hover:text-pure'
                  }`}
                >
                  {s.label}
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              id="hud-3d-orbit-btn"
              onClick={() => {
                setMenuOpen(false);
                setInspectMode(!inspectMode);
              }}
              aria-pressed={inspectMode}
              className={`hidden h-9 items-center gap-2 rounded-full border px-4 text-[12.5px] font-medium tracking-[-0.01em] transition-colors duration-300 sm:inline-flex ${
                inspectMode
                  ? 'border-pure bg-pure text-canvas'
                  : 'border-ink/15 text-ink/80 hover:border-ink/40 hover:text-pure'
              }`}
            >
              {inspectMode ? 'Exit 3D' : 'Inspect 3D'}
            </button>

            <a
              href="/login.html"
              className="hidden h-9 items-center rounded-full border border-ink/15 px-4 text-[12.5px] font-medium tracking-[-0.01em] text-ink/80 transition-colors duration-300 hover:border-ink/40 hover:text-pure sm:inline-flex"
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
          className="fixed inset-0 z-40 flex flex-col justify-between bg-canvas px-5 pb-8 pt-24 sm:px-8 lg:hidden"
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
                className="flex items-baseline justify-between border-b border-ink/10 py-4"
              >
                <span className="font-display text-[24px] font-medium tracking-display text-pure">
                  {s.label}
                </span>
                <span className="font-mono text-[11px] tabular-nums text-ink/40">{s.num}</span>
              </a>
            ))}
          </nav>

          <div className="mt-8 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                setInspectMode(!inspectMode);
              }}
              className="h-12 rounded-full border border-ink/20 text-[13px] font-medium text-ink"
            >
              {inspectMode ? 'Exit 3D' : 'Inspect 3D'}
            </button>
            <a
              href="/login.html"
              className="flex h-12 items-center justify-center rounded-full bg-pure text-[13px] font-medium text-canvas"
            >
              Access Dashboard
            </a>
          </div>
        </div>
      )}

      {/* Quiet Right-Edge Index Rail (Desktop) */}
      <aside
        className={`pointer-events-none fixed right-5 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-center gap-4 transition-opacity duration-300 lg:right-8 lg:flex ${
          inspectMode ? 'opacity-0' : 'opacity-100'
        }`}
        aria-hidden="true"
      >
        <span className="font-mono text-[10.5px] tabular-nums text-ink/80">{currentMeta.num}</span>
        <div className="relative h-28 w-px overflow-hidden bg-ink/10">
          <div
            ref={railRef}
            className="absolute inset-0 origin-top bg-ink/70"
            style={{ transform: 'scaleY(0)' }}
          />
        </div>
        <span className="font-mono text-[10.5px] tabular-nums text-ink/35">07</span>
      </aside>

      {/* Interactive 3D Inspect Mode Pill */}
      {inspectMode && (
        <div
          className="fixed bottom-6 left-1/2 z-50 flex max-w-[92vw] -translate-x-1/2 flex-wrap items-center justify-center gap-3 rounded-full border border-ink/15 bg-canvas px-4 py-2.5 sm:gap-4 sm:px-5"
          role="region"
          aria-label="3D hardware inspection controls"
        >
          <span className="flex items-center gap-2 text-[12.5px] font-medium text-ink/80">
            <span className="h-[6px] w-[6px] rounded-full bg-accent" />
            Drag or scroll to inspect
          </span>

          <button
            type="button"
            onClick={() => setInspectExploded(!inspectExploded)}
            aria-pressed={inspectExploded}
            className={`border-l border-ink/15 pl-3 text-[12.5px] font-medium transition-colors sm:pl-4 ${
              inspectExploded ? 'text-accent' : 'text-ink/70 hover:text-pure'
            }`}
          >
            {inspectExploded ? 'Assemble view' : 'Exploded view'}
          </button>

          <button
            type="button"
            onClick={() => setInspectMode(false)}
            className="border-l border-ink/15 pl-3 text-[12.5px] font-medium text-pure transition-colors hover:text-accent sm:pl-4"
          >
            Exit Inspect
          </button>
        </div>
      )}
    </>
  );
}
