import React from 'react';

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

export function SectionLabel({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <p className={`font-sans text-[13px] font-medium tracking-[-0.01em] text-ink/50 ${className}`}>
      {children}
    </p>
  );
}

export function HudLabel({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span className={`font-mono text-[11px] tracking-[0.04em] text-ink/45 ${className}`}>
      {children}
    </span>
  );
}

export function LiveDot({
  active = true,
  className = '',
}: {
  active?: boolean;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block h-[6px] w-[6px] rounded-full transition-colors duration-500 ${
        active ? 'bg-accent' : 'bg-ink/20'
      } ${className}`}
    />
  );
}

export const displayXL =
  'font-display font-medium text-[clamp(2.75rem,7vw,6.75rem)] leading-[0.96] tracking-tightest text-pure';
export const displayL =
  'font-display font-medium text-[clamp(2.1rem,4.6vw,4.3rem)] leading-[1.01] tracking-display text-pure';
export const displayM =
  'font-display font-medium text-[clamp(1.65rem,3vw,2.75rem)] leading-[1.05] tracking-display text-pure';
export const bodyL = 'text-[16px] leading-[1.65] text-ink/75 md:text-[18px]';
export const bodyM = 'text-[14.5px] leading-[1.65] text-ink/65 md:text-[15.5px]';

export const buttonPrimary =
  'inline-flex h-12 items-center gap-2.5 rounded-full bg-pure px-6 text-[13.5px] font-medium tracking-[-0.01em] text-canvas transition-[background-color,transform] duration-300 ease-quiet hover:bg-ink';
export const buttonGhost =
  'inline-flex h-12 items-center gap-2.5 rounded-full border border-ink/20 px-6 text-[13.5px] font-medium tracking-[-0.01em] text-ink transition-[border-color,color,transform] duration-300 ease-quiet hover:border-ink/50 hover:text-pure';
export const buttonText =
  'inline-flex h-12 items-center gap-2 px-3 text-[13.5px] font-medium tracking-[-0.01em] text-ink/65 underline decoration-ink/25 underline-offset-[6px] transition-colors duration-300 hover:text-pure hover:decoration-ink/60';

export function ArrowIcon({ direction = 'right' }: { direction?: 'right' | 'down' | 'up-right' }) {
  const d =
    direction === 'down'
      ? 'M8 3v10M3.5 8.5 8 13l4.5-4.5'
      : direction === 'up-right'
        ? 'M5 11 11 5M6 5h5v5'
        : 'M3 8h10M9 4l4 4-4 4';
  return (
    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d={d}
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
