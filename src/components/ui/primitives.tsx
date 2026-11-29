import React from 'react';

/**
 * Design-system primitives for the Cochlea Cap visual language.
 * Pure presentational, server-safe (no hooks).
 */

export function Frame({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`mx-auto w-full max-w-frame px-5 sm:px-8 lg:px-14 ${className}`}>{children}</div>
  );
}

/** Section index label: "03 — How it works" in quiet mono. */
export function Eyebrow({
  index,
  label,
  className = '',
}: {
  index?: string;
  label: string;
  className?: string;
}) {
  return (
    <p
      className={`flex items-center gap-3 font-mono text-[11px] uppercase tracking-hud text-ink/45 ${className}`}
    >
      {index ? <span className="tabular-nums text-ink/80">{index}</span> : null}
      {index ? <span aria-hidden="true" className="h-px w-6 bg-ink/20" /> : null}
      <span>{label}</span>
    </p>
  );
}

/** Small uppercase HUD label used above figures and in telemetry rows. */
export function HudLabel({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`font-mono text-[10.5px] uppercase tracking-hud text-ink/40 ${className}`}
    >
      {children}
    </span>
  );
}

/** Live-state dot. The only place the accent appears as a solid. */
export function LiveDot({ active = true, className = '' }: { active?: boolean; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block h-[5px] w-[5px] rounded-full transition-colors duration-500 ${
        active ? 'bg-accent' : 'bg-ink/20'
      } ${className}`}
    />
  );
}

export const displayXL =
  'font-display font-medium text-[clamp(3rem,8.4vw,8.25rem)] leading-[0.92] tracking-tightest text-ink';
export const displayL =
  'font-display font-medium text-[clamp(2.4rem,5.6vw,5.5rem)] leading-[0.96] tracking-display text-ink';
export const displayM =
  'font-display font-medium text-[clamp(1.9rem,3.6vw,3.4rem)] leading-[1.02] tracking-display text-ink';
export const bodyL = 'text-[16px] leading-[1.6] text-ink/60 md:text-[18px]';
export const bodyM = 'text-[14.5px] leading-[1.6] text-ink/55 md:text-[15.5px]';

export const buttonPrimary =
  'inline-flex h-12 items-center gap-3 rounded-full bg-ink px-6 font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-canvas transition-[background-color,transform] duration-300 ease-quiet hover:bg-white';
export const buttonGhost =
  'inline-flex h-12 items-center gap-3 rounded-full border border-ink/20 px-6 font-mono text-[11px] uppercase tracking-[0.16em] text-ink/80 transition-[border-color,color,transform] duration-300 ease-quiet hover:border-ink/50 hover:text-ink';

export function ArrowIcon({ direction = 'right' }: { direction?: 'right' | 'down' | 'up-right' }) {
  const d =
    direction === 'down'
      ? 'M8 3v10M3.5 8.5 8 13l4.5-4.5'
      : direction === 'up-right'
        ? 'M5 11 11 5M6 5h5v5'
        : 'M3 8h10M9 4l4 4-4 4';
  return (
    <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d={d} stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
