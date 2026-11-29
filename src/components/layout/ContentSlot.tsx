'use client';

import React from 'react';
import type { ProductImageAsset } from '@/config/assets';
import { displayL, Eyebrow } from '@/components/ui/primitives';

export interface SectionHeaderSlotProps {
  index?: string;
  eyebrow: string;
  headline: React.ReactNode;
  subheadline?: React.ReactNode;
  headingId?: string;
  asideSlot?: React.ReactNode;
  className?: string;
  headlineClassName?: string;
}

export function SectionHeaderSlot({
  index,
  eyebrow,
  headline,
  subheadline,
  headingId,
  asideSlot,
  className = '',
  headlineClassName = '',
}: SectionHeaderSlotProps) {
  return (
    <header className={`flex flex-col gap-10 md:flex-row md:items-end md:justify-between ${className}`}>
      <div className="min-w-0">
        <Eyebrow index={index} label={eyebrow} className="mb-8" />
        <h2 id={headingId} className={`${displayL} text-balance ${headlineClassName}`}>
          {headline}
        </h2>
        {subheadline ? <div className="mt-8">{subheadline}</div> : null}
      </div>
      {asideSlot ? <div className="shrink-0">{asideSlot}</div> : null}
    </header>
  );
}

export interface ProductPlateSlotProps {
  asset: ProductImageAsset;
  eyebrow: string;
  title: string;
  tag: string;
  mediaSlot?: React.ReactNode;
  maxWidthClass?: string;
  className?: string;
}

/**
 * Product stills are photographed on pure white. On the charcoal stage they are
 * presented as framed studio prints: white plate, hairline caption below.
 */
export function ProductPlateSlot({
  asset,
  eyebrow,
  title,
  tag,
  mediaSlot,
  maxWidthClass = 'max-w-[520px]',
  className = '',
}: ProductPlateSlotProps) {
  return (
    <figure className={`group ${className}`}>
      <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-[2px] bg-white p-8 md:p-12">
        {mediaSlot ?? (
          <picture
            className={`w-full ${maxWidthClass} transition-transform duration-[1200ms] ease-quiet group-hover:scale-[1.025]`}
          >
            <source srcSet={asset.webp} type="image/webp" />
            <img
              src={asset.png}
              alt={asset.alt}
              width={asset.width}
              height={asset.height}
              loading="lazy"
              decoding="async"
              className="h-auto w-full object-contain"
            />
          </picture>
        )}
      </div>
      <figcaption className="mt-5 flex items-baseline justify-between gap-4 border-t border-ink/[0.08] pt-4">
        <div>
          <span className="font-mono text-[10.5px] uppercase tracking-hud text-ink/40">{eyebrow}</span>
          <p className="mt-1.5 font-display text-[17px] font-medium tracking-[-0.02em] text-ink">
            {title}
          </p>
        </div>
        <span className="hidden font-mono text-[10.5px] uppercase tracking-hud text-ink/40 sm:inline">
          {tag}
        </span>
      </figcaption>
    </figure>
  );
}
