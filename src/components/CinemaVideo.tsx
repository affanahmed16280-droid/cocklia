'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { subscribeUI } from '@/lib/scrollStore';

export interface CinemaVideoProps {
  src: string;
  poster: string;
  sizes?: string;
  className?: string;
  objectPosition?: string;
  priority?: boolean;
  alt?: string;
  onReady?: () => void;
}

/**
 * Seamless looping inline product video backed by Next-optimized WebP posters.
 * Uses two-tier IntersectionObserver loading (`550px` network warmup margin, `120px` playback gate)
 * so only the hero film streams eagerly on initial paint while below-the-fold clips pre-warm cleanly.
 */
export function CinemaVideo({
  src,
  poster,
  sizes = '100vw',
  className = '',
  objectPosition = '50% 50%',
  priority = false,
  alt = 'Cochlea Cap hardware studio film',
  onReady,
}: CinemaVideoProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [motionPaused, setMotionPaused] = useState(false);
  const [shouldLoad, setShouldLoad] = useState(priority);
  const [isVisible, setIsVisible] = useState(priority);
  const readyCalledRef = useRef(false);

  const notifyReady = () => {
    if (!readyCalledRef.current) {
      readyCalledRef.current = true;
      onReady?.();
    }
  };

  useEffect(() => {
    readyCalledRef.current = false;
    const el = videoRef.current;
    if (el && el.readyState >= 2) {
      notifyReady();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src]);

  useEffect(() => {
    return subscribeUI((ui) => {
      setMotionPaused(ui.motionPaused);
    });
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const isRendered = rect.width > 0 && rect.height > 0;
    if (isRendered && rect.bottom > -550 && rect.top < window.innerHeight + 550) {
      setShouldLoad(true);
    }
    if (isRendered && rect.bottom > -120 && rect.top < window.innerHeight + 120) {
      setIsVisible(true);
    }

    const loadObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && entry.boundingClientRect.width > 0) {
          setShouldLoad(true);
          loadObserver.disconnect();
        }
      },
      { rootMargin: '550px 0px', threshold: 0.01 }
    );

    const playObserver = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting && entry.boundingClientRect.width > 0);
      },
      { rootMargin: '120px 0px', threshold: 0.01 }
    );

    loadObserver.observe(container);
    playObserver.observe(container);
    return () => {
      loadObserver.disconnect();
      playObserver.disconnect();
    };
  }, [src]);

  useEffect(() => {
    const el = videoRef.current;
    if (!el || !shouldLoad) return;

    el.muted = true;
    el.defaultMuted = true;
    el.playsInline = true;

    if (motionPaused || !isVisible) {
      el.pause();
      return;
    }

    const tryPlay = () => {
      const p = el.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {});
      }
    };

    tryPlay();

    const retryIfPaused = () => {
      if (el.paused && !motionPaused && isVisible) {
        tryPlay();
      }
    };
    window.addEventListener('pointerdown', retryIfPaused, { once: true, passive: true });
    window.addEventListener('scroll', retryIfPaused, { once: true, passive: true });
    window.addEventListener('keydown', retryIfPaused, { once: true });

    return () => {
      window.removeEventListener('pointerdown', retryIfPaused);
      window.removeEventListener('scroll', retryIfPaused);
      window.removeEventListener('keydown', retryIfPaused);
    };
  }, [isVisible, motionPaused, shouldLoad, src]);

  return (
    <div ref={containerRef} className={`relative overflow-hidden bg-canvas ${className}`}>
      {/* Next.js optimized AVIF/WebP poster layer behind the video element */}
      <Image
        src={poster}
        alt=""
        fill
        priority={priority}
        fetchPriority={priority ? 'high' : 'low'}
        sizes={sizes}
        quality={priority ? 80 : 70}
        aria-hidden="true"
        className="pointer-events-none z-0 select-none object-cover"
        style={{ objectPosition }}
      />

      <video
        key={src}
        ref={videoRef}
        src={shouldLoad ? src : undefined}
        autoPlay={shouldLoad && !motionPaused}
        muted
        loop
        playsInline
        preload={shouldLoad ? 'auto' : 'none'}
        disablePictureInPicture
        aria-label={alt}
        onLoadedData={notifyReady}
        onCanPlay={notifyReady}
        onPlaying={notifyReady}
        className="relative z-[1] h-full w-full object-cover"
        style={{ objectPosition }}
      />
    </div>
  );
}
