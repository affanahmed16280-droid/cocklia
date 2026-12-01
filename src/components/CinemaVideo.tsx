'use client';

import React, { useEffect, useRef, useState } from 'react';
import { subscribeUI } from '@/lib/scrollStore';

export interface CinemaVideoProps {
  src: string;
  poster: string;
  className?: string;
  objectPosition?: string;
  priority?: boolean;
  alt?: string;
  onReady?: () => void;
}

/**
 * Seamless looping inline product video backed by studio WebP posters.
 * Always keeps `<video>` visible at opacity 100 and enforces muted inline playback,
 * only pausing offscreen via IntersectionObserver or when explicitly paused by the user.
 */
export function CinemaVideo({
  src,
  poster,
  className = '',
  objectPosition = '50% 50%',
  priority = false,
  alt = 'Cochlea Cap hardware studio film',
  onReady,
}: CinemaVideoProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [motionPaused, setMotionPaused] = useState(false);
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
    const el = videoRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    if (rect.bottom > -240 && rect.top < window.innerHeight + 240) {
      setIsVisible(true);
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      { rootMargin: '240px 0px', threshold: 0.01 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [src]);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;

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

    // Retry once on first gesture/scroll if autoplay policy deferred initial play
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
  }, [isVisible, motionPaused, src]);

  return (
    <div className={`relative overflow-hidden bg-canvas ${className}`}>
      {/* Poster fallback under the live video layer guarantees zero frame flash */}
      <img
        src={poster}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 h-full w-full select-none object-cover"
        style={{ objectPosition }}
        decoding={priority ? 'sync' : 'async'}
        loading={priority ? 'eager' : 'lazy'}
      />

      <video
        key={src}
        ref={videoRef}
        src={src}
        poster={poster}
        autoPlay={!motionPaused}
        muted
        loop
        playsInline
        preload="auto"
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
