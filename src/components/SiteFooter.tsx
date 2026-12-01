'use client';

import React from 'react';
import Image from 'next/image';
import { useSmoothScroll } from '@/components/SmoothScrollProvider';
import { Frame } from '@/components/ui/primitives';

const FOOTER_LINKS = [
  { href: '#problem', label: 'The Problem' },
  { href: '#how-it-works', label: 'How It Works' },
  { href: '#research', label: 'Research' },
  { href: '#engineering', label: 'Engineering' },
  { href: '#app', label: 'App' },
  { href: '#roadmap', label: 'Roadmap' },
];

export function SiteFooter() {
  const { scrollTo } = useSmoothScroll();

  return (
    <footer
      id="site-footer"
      className="relative z-10 border-t border-ink/10 bg-canvas py-8"
    >
      <Frame className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
        <div className="flex shrink-0 items-center gap-3 whitespace-nowrap">
          <Image
            src="/assets/logo.png"
            alt="Cochlea Cap"
            width={20}
            height={20}
            sizes="20px"
            loading="lazy"
            className="h-5 w-5 rounded-full object-cover"
          />
          <span className="font-display text-[14px] font-medium tracking-[-0.02em] text-pure">
            Cochlea Cap
          </span>
        </div>

        <nav
          className="flex flex-wrap gap-x-5 gap-y-2 text-[12.5px] font-medium text-ink/70"
          aria-label="Footer navigation"
        >
          {FOOTER_LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={(e) => {
                e.preventDefault();
                scrollTo(l.href);
              }}
              className="whitespace-nowrap transition-colors hover:text-pure"
            >
              {l.label}
            </a>
          ))}
          <a
            href="/login.html"
            className="whitespace-nowrap text-pure transition-colors hover:text-accent"
          >
            Access Dashboard
          </a>
        </nav>

        <p className="shrink-0 whitespace-nowrap text-[12px] text-ink/65">
          &copy; {new Date().getFullYear()} Cochlea Cap · Engineered and tested in Dhaka
        </p>
      </Frame>
    </footer>
  );
}
