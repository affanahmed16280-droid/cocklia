'use client';

import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { scrollState } from '@/lib/scrollStore';

interface MagneticButtonProps {
  children: React.ReactNode;
  className?: string;
  href?: string;
  target?: string;
  rel?: string;
  onClick?: (e: React.MouseEvent<HTMLElement>) => void;
  ariaLabel?: string;
  type?: 'button' | 'submit';
}

export function MagneticButton({
  children,
  className = '',
  href,
  target,
  rel,
  onClick,
  ariaLabel,
  type = 'button',
}: MagneticButtonProps) {
  const ref = useRef<HTMLAnchorElement & HTMLButtonElement>(null);
  const xToRef = useRef<gsap.QuickToFunc | null>(null);
  const yToRef = useRef<gsap.QuickToFunc | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      xToRef.current = gsap.quickTo(el, 'x', { duration: 0.45, ease: 'power3.out' });
      yToRef.current = gsap.quickTo(el, 'y', { duration: 0.45, ease: 'power3.out' });
    }, el);

    return () => {
      xToRef.current = null;
      yToRef.current = null;
      ctx.revert();
    };
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (scrollState.reducedMotion || e.pointerType !== 'mouse' || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 11;
    const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 11;
    xToRef.current?.(dx);
    yToRef.current?.(dy);
  };

  const handlePointerLeave = () => {
    xToRef.current?.(0);
    yToRef.current?.(0);
  };

  const baseClass = `inline-flex items-center justify-center will-change-transform ${className}`;

  if (href) {
    return (
      <a
        ref={ref}
        href={href}
        target={target}
        rel={rel}
        onClick={onClick}
        aria-label={ariaLabel}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className={baseClass}
      >
        {children}
      </a>
    );
  }

  return (
    <button
      ref={ref}
      type={type}
      onClick={onClick}
      aria-label={ariaLabel}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={baseClass}
    >
      {children}
    </button>
  );
}
