'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useSmoothScroll } from './SmoothScrollProvider';
import { EXTERNAL_LINKS, PRODUCT_ASSETS } from '@/config/assets';
import { getSectionMeta, SECTIONS } from '@/config/sections';
import {
  HardwarePart,
  scrollState,
  setInspectMode,
  setLockedPart,
  subscribeUI,
} from '@/lib/scrollStore';

const PART_LABEL: Record<Exclude<HardwarePart, null>, string> = {
  mics: 'Microphone array',
  mcu: 'TinyML processor',
  band: 'Haptic wristband',
};

export function QuietHud() {
  const { scrollTo } = useSmoothScroll();
  const railRef = useRef<HTMLDivElement>(null);
  const [activeSection, setActiveSection] = useState(0);
  const [inspectMode, setLocalInspect] = useState(false);
  const [webglFallback, setLocalWebglFallback] = useState(false);
  const [lockedPart, setLocalLockedPart] = useState<HardwarePart>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const unsub = subscribeUI((ui) => {
      setActiveSection(ui.section);
      setLocalInspect(ui.inspectMode);
      setLocalWebglFallback(ui.webglFallback);
      setLocalLockedPart(ui.lockedPart);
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
        setLockedPart(null);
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

  const currentMeta = getSectionMeta(activeSection);
  const total = String(SECTIONS.length).padStart(2, '0');

  return (
    <>
      {/* Top bar */}
      <header
        className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-500 ${
          scrolled || menuOpen ? 'border-ink/[0.07] bg-canvas/95' : 'border-transparent bg-transparent'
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
              src={PRODUCT_ASSETS.logo.src}
              alt=""
              width={24}
              height={24}
              className="h-6 w-6 rounded-full object-cover"
            />
            <span className="font-display text-[15px] font-medium tracking-[-0.02em] text-ink">
              Cochlea Cap
            </span>
          </a>

          <nav className="hidden items-center gap-8 lg:flex" aria-label="Primary">
            {SECTIONS.filter((s) => s.showInTopNav).map((s) => {
              const isActive = activeSection === s.index;
              return (
                <a
                  key={s.id}
                  href={s.href}
                  onClick={(e) => handleLink(e, s.href)}
                  aria-current={isActive ? 'true' : undefined}
                  className={`font-mono text-[10.5px] uppercase tracking-hud transition-colors duration-300 ${
                    isActive ? 'text-ink' : 'text-ink/40 hover:text-ink/80'
                  }`}
                >
                  {s.label}
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            {!webglFallback && (
              <button
                type="button"
                onClick={() => setInspectMode(!inspectMode)}
                aria-pressed={inspectMode}
                className={`hidden h-9 items-center gap-2 rounded-full border px-4 font-mono text-[10.5px] uppercase tracking-hud transition-colors duration-300 sm:inline-flex ${
                  inspectMode
                    ? 'border-ink bg-ink text-canvas'
                    : 'border-ink/15 text-ink/70 hover:border-ink/40 hover:text-ink'
                }`}
              >
                {inspectMode ? 'Exit 3D' : 'Inspect 3D'}
              </button>
            )}
            <a
              href={EXTERNAL_LINKS.dashboardLogin}
              className="hidden h-9 items-center rounded-full border border-ink/15 px-4 font-mono text-[10.5px] uppercase tracking-hud text-ink/70 transition-colors duration-300 hover:border-ink/40 hover:text-ink sm:inline-flex"
            >
              Dashboard
            </a>
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              className="flex h-10 w-10 flex-col items-center justify-center gap-[5px] lg:hidden"
            >
              <span
                className={`h-px w-5 bg-ink transition-transform duration-300 ease-quiet ${
                  menuOpen ? 'translate-y-[3px] rotate-45' : ''
                }`}
              />
              <span
                className={`h-px w-5 bg-ink transition-transform duration-300 ease-quiet ${
                  menuOpen ? '-translate-y-[3px] -rotate-45' : ''
                }`}
              />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile menu */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-40 flex flex-col justify-between bg-canvas px-5 pb-8 pt-24 sm:px-8 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
        >
          <nav className="flex flex-col border-t border-ink/[0.08]">
            {SECTIONS.map((s) => (
              <a
                key={s.id}
                href={s.href}
                onClick={(e) => handleLink(e, s.href)}
                className="flex items-baseline justify-between border-b border-ink/[0.08] py-4"
              >
                <span className="font-display text-[28px] font-medium tracking-display text-ink">
                  {s.label}
                </span>
                <span className="font-mono text-[11px] tabular-nums text-ink/35">{s.num}</span>
              </a>
            ))}
          </nav>
          <div className="mt-8 grid grid-cols-2 gap-3">
            {!webglFallback ? (
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  setInspectMode(!inspectMode);
                }}
                className="h-12 rounded-full border border-ink/20 font-mono text-[11px] uppercase tracking-hud text-ink/80"
              >
                {inspectMode ? 'Exit 3D' : 'Inspect 3D'}
              </button>
            ) : (
              <span />
            )}
            <a
              href={EXTERNAL_LINKS.dashboardLogin}
              className="flex h-12 items-center justify-center rounded-full bg-ink font-mono text-[11px] uppercase tracking-hud text-canvas"
            >
              Dashboard
            </a>
          </div>
        </div>
      )}

      {/* Right-edge index rail (desktop): 1px track, tabular numbers */}
      <aside
        className="pointer-events-none fixed right-5 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-center gap-4 lg:right-8 lg:flex"
        aria-hidden="true"
      >
        <span className="font-mono text-[10px] tabular-nums text-ink/80">{currentMeta.num}</span>
        <div className="relative h-32 w-px overflow-hidden bg-ink/10">
          <div
            ref={railRef}
            className="absolute inset-0 origin-top bg-ink/70"
            style={{ transform: 'scaleY(0)' }}
          />
        </div>
        <span className="font-mono text-[10px] tabular-nums text-ink/30">{total}</span>
      </aside>

      {/* Engineering macro-focus pill */}
      {!inspectMode && lockedPart && activeSection === 4 && (
        <div className="fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-4 rounded-full border border-ink/15 bg-canvas px-5 py-2.5">
          <span className="flex items-center gap-2.5 font-mono text-[10.5px] uppercase tracking-hud text-ink/80">
            <span className="h-[5px] w-[5px] rounded-full bg-accent" />
            {PART_LABEL[lockedPart]}
          </span>
          <button
            type="button"
            onClick={() => setLockedPart(null)}
            className="border-l border-ink/15 pl-4 font-mono text-[10.5px] uppercase tracking-hud text-ink/50 hover:text-ink"
          >
            Clear
          </button>
        </div>
      )}

      {/* Inspect mode pill */}
      {inspectMode && (
        <div className="fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-4 rounded-full border border-ink/15 bg-canvas px-5 py-2.5">
          <span className="font-mono text-[10.5px] uppercase tracking-hud text-ink/70">
            Drag to orbit · Pinch or scroll to zoom
          </span>
          <button
            type="button"
            onClick={() => setInspectMode(false)}
            className="border-l border-ink/15 pl-4 font-mono text-[10.5px] uppercase tracking-hud text-ink hover:text-accent"
          >
            Exit
          </button>
        </div>
      )}
    </>
  );
}
