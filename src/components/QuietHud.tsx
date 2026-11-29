'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useSmoothScroll } from './SmoothScrollProvider';
import { scrollState, setInspectMode, subscribeUI } from '@/lib/scrollStore';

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
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const unsub = subscribeUI((ui) => {
      setActiveSection(ui.section);
      setLocalInspect(ui.inspectMode);
    });

    const onScroll = () => {
      setScrolled(window.scrollY > 36);
      if (railRef.current) {
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const p = scrollState.progress > 0 ? scrollState.progress : window.scrollY / maxScroll;
        railRef.current.style.transform = `scaleX(${Math.max(0, Math.min(1, p))})`;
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

  const handleLink = (e: React.MouseEvent, target: string) => {
    e.preventDefault();
    setMenuOpen(false);
    setInspectMode(false);
    scrollTo(target);
  };

  const currentMeta = SECTIONS[activeSection] ?? SECTIONS[0];

  return (
    <>
      {/* Compositor-only global scroll progress hairline */}
      <div
        className="pointer-events-none fixed left-0 right-0 top-0 z-[60] h-[2px] bg-[#0F1714]/[0.06]"
        aria-hidden="true"
      >
        <div
          ref={railRef}
          className="h-full origin-left bg-[#138A72]"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>

      {/* Minimal Top Navigation */}
      <header
        className={`fixed left-0 right-0 top-0 z-50 border-b transition-colors duration-300 ${
          scrolled
            ? 'border-[#0F1714]/[0.10] bg-white/90 backdrop-blur-md'
            : 'border-transparent bg-transparent'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-[1380px] items-center justify-between px-5 md:px-10">
          <a
            href="#hero"
            onClick={(e) => handleLink(e, '#hero')}
            className="flex items-center gap-3 font-display text-sm font-semibold tracking-tight text-[#0F1714]"
          >
            <img
              src="/assets/logo.png"
              alt="Cochlea Cap"
              width={28}
              height={28}
              className="h-7 w-7 rounded-full object-cover"
            />
            <span>
              Cochlea<span className="text-[#138A72]">Cap</span>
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
                  className={`font-mono text-[11px] uppercase tracking-[0.16em] transition-colors ${
                    isActive ? 'font-medium text-[#0F1714]' : 'text-[#4A5A54] hover:text-[#0F1714]'
                  }`}
                >
                  <span className="mr-1.5 text-[#5E7069]">{s.num}</span>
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
              className={`hidden h-9 items-center gap-1.5 border px-3 font-mono text-[11px] uppercase tracking-[0.15em] transition-colors sm:inline-flex ${
                inspectMode
                  ? 'border-[#138A72] bg-[#138A72] text-white'
                  : 'border-[#0F1714]/[0.16] bg-white/85 text-[#4A5A54] hover:border-[#138A72] hover:text-[#138A72]'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  inspectMode ? 'bg-white' : 'bg-[#138A72]'
                }`}
              />
              {inspectMode ? 'Exit 3D' : '3D Orbit'}
            </button>

            <a
              href="/login.html"
              className="hidden h-9 items-center border border-[#0F1714]/[0.18] bg-white/85 px-4 font-mono text-[11px] uppercase tracking-[0.16em] text-[#0F1714] transition-colors hover:border-[#138A72] hover:text-[#138A72] sm:inline-flex"
            >
              Access Dashboard
            </a>

            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="flex h-10 w-10 flex-col items-center justify-center gap-1.5 border border-[#0F1714]/[0.16] bg-white/85 lg:hidden"
            >
              <span
                className={`h-px w-4 bg-[#0F1714] transition-transform duration-200 ${
                  menuOpen ? 'translate-y-[3.5px] rotate-45' : ''
                }`}
              />
              <span
                className={`h-px w-4 bg-[#0F1714] transition-transform duration-200 ${
                  menuOpen ? '-translate-y-[3.5px] -rotate-45' : ''
                }`}
              />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Nav Drawer */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-40 flex flex-col justify-between bg-white/95 px-6 pb-10 pt-24 backdrop-blur-md lg:hidden"
          role="dialog"
          aria-label="Mobile navigation"
        >
          <nav className="flex flex-col divide-y divide-[#0F1714]/[0.10]">
            {SECTIONS.map((s) => (
              <a
                key={s.id}
                href={s.id}
                onClick={(e) => handleLink(e, s.id)}
                className="flex items-baseline justify-between py-4 font-display text-2xl font-medium tracking-tight text-[#0F1714]"
              >
                <span>{s.label}</span>
                <span className="font-mono text-xs text-[#5E7069]">{s.num}</span>
              </a>
            ))}
          </nav>

          <div className="mt-6 flex flex-col gap-3">
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                setInspectMode(!inspectMode);
              }}
              className="flex w-full items-center justify-center border border-[#0F1714]/[0.18] bg-white py-3 font-mono text-xs uppercase tracking-[0.18em] text-[#0F1714]"
            >
              {inspectMode ? 'Exit 3D Orbit' : 'Inspect 3D Hardware'}
            </button>
            <a
              href="/login.html"
              className="flex w-full items-center justify-center bg-[#138A72] py-3.5 font-mono text-xs uppercase tracking-[0.18em] text-white"
            >
              Access Dashboard
            </a>
          </div>
        </div>
      )}

      {/* Quiet Right-Edge Section & Progress Indicator (Desktop) */}
      <aside
        className="pointer-events-none fixed right-5 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-end gap-3 border border-[#0F1714]/[0.10] bg-white/90 px-2.5 py-3 shadow-sm backdrop-blur-md md:flex"
        aria-hidden="true"
      >
        <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#4A5A54] tabular-nums">
          <span className="text-[#0F1714]">{currentMeta.num}</span>
          <span className="mx-1 text-[#5E7069]">/</span>
          <span className="text-[#5E7069]">07</span>
        </div>

        <div className="relative h-28 w-px bg-[#0F1714]/[0.12]">
          <div
            className="w-px bg-[#138A72] transition-all duration-300 ease-out"
            style={{ height: `${((activeSection + 1) / 7) * 100}%` }}
          />
        </div>

        <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#5E7069]">
          {currentMeta.label}
        </div>
      </aside>

      {/* Interactive 3D Inspect Mode Pill */}
      {inspectMode && (
        <div className="fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-4 border border-[#138A72]/45 bg-white/95 px-5 py-2.5 shadow-sm backdrop-blur-md">
          <span className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[#0F1714]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#138A72]" />
            Drag to orbit 3D hardware
          </span>
          <button
            type="button"
            onClick={() => setInspectMode(false)}
            className="border-l border-[#0F1714]/[0.14] pl-4 font-mono text-[11px] uppercase tracking-[0.16em] text-[#138A72] hover:text-[#0F1714]"
          >
            Exit Inspect
          </button>
        </div>
      )}
    </>
  );
}
