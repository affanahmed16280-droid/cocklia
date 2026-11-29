'use client';

import React, { useCallback, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { SECTION_BY_ID, type SectionId } from '@/config/sections';
import { useSmoothScroll } from '@/components/SmoothScrollProvider';
import { setSectionProgress, setUISection } from '@/lib/scrollStore';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export interface ScrollSectionProps {
  sectionId: SectionId;
  ariaLabelledBy?: string;
  className?: string;
  /** Disable automatic section-progress tracking when a child owns a pinned sub-timeline */
  trackProgress?: boolean;
  onProgress?: (progress: number) => void;
  children: React.ReactNode;
}

export const ScrollSection = React.forwardRef<HTMLElement, ScrollSectionProps>(
  function ScrollSection(
    {
      sectionId,
      ariaLabelledBy,
      className = '',
      trackProgress = true,
      onProgress,
      children,
    },
    forwardedRef
  ) {
    const ownRef = useRef<HTMLElement | null>(null);
    const { reducedMotion } = useSmoothScroll();
    const meta = SECTION_BY_ID[sectionId];

    const setRefs = useCallback(
      (node: HTMLElement | null) => {
        ownRef.current = node;
        if (typeof forwardedRef === 'function') {
          forwardedRef(node);
        } else if (forwardedRef) {
          forwardedRef.current = node;
        }
      },
      [forwardedRef]
    );

    useGSAP(
      () => {
        const el = ownRef.current;
        if (!el) return;

        ScrollTrigger.create({
          trigger: el,
          start: 'top center',
          end: meta.index === 6 ? 'bottom bottom' : 'bottom center',
          onEnter: () => setUISection(meta.index),
          onEnterBack: () => setUISection(meta.index),
          onUpdate: trackProgress
            ? (self) => {
                setSectionProgress(meta.index, self.progress);
                onProgress?.(self.progress);
              }
            : undefined,
        });
      },
      { scope: ownRef, dependencies: [meta.index, reducedMotion, trackProgress], revertOnUpdate: true }
    );

    return (
      <section
        ref={setRefs}
        id={meta.id}
        data-section-id={meta.id}
        data-section-index={meta.index}
        aria-labelledby={ariaLabelledBy}
        className={className}
      >
        {children}
      </section>
    );
  }
);
