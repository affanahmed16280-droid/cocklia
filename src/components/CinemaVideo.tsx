'use client';

import React, { useEffect, useRef, useState } from 'react';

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
 * Looping, muted inline product video built on top of rendered studio MP4 clips.
 * Automatically pauses outside the viewport and respects `prefers-reduced-motion`
 * by resting on the high-resolution WebP poster frame.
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
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isVisible, setIsVisible] = useState(priority);
  const [isVideoReady, setIsVideoReady] = useState(false);
  const readyCalledRef = useRef(false);

  const notifyReady = () => {
    setIsVideoReady(true);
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
    } else {
      setIsVideoReady(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncMotion = () => setReducedMotion(mq.matches);
    syncMotion();
    mq.addEventListener('change', syncMotion);
    return () => mq.removeEventListener('change', syncMotion);
  }, []);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;

    if (reducedMotion) {
      el.pause();
      if (!readyCalledRef.current) {
        readyCalledRef.current = true;
        onReady?.();
      }
      return;
    }

    if (el.readyState >= 2) {
      notifyReady();
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      { rootMargin: '180px 0px', threshold: 0.01 }
    );

    observer.observe(el);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reducedMotion, src]);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;

    if (reducedMotion || !isVisible) {
      el.pause();
      return;
    }

    const playPromise = el.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Autoplay may still be settling; poster remains visible until playback begins.
      });
    }
  }, [isVisible, reducedMotion, src]);

  return (
    <div className={`relative overflow-hidden bg-canvas ${className}`}>
      {/* Poster layer guarantees zero black flicker when swapping sources or initializing */}
      <img
        src={poster}
        alt={alt}
        className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover"
        style={{ objectPosition }}
        decoding={priority ? 'sync' : 'async'}
        loading={priority ? 'eager' : 'lazy'}
      />

      <video
        key={src}
        ref={videoRef}
        src={src}
        poster={poster}
        autoPlay={!reducedMotion}
        muted
        loop
        playsInline
        preload={priority ? 'auto' : 'metadata'}
        disablePictureInPicture
        aria-label={alt}
        onLoadedData={notifyReady}
        onCanPlay={notifyReady}
        className={`relative z-[1] h-full w-full object-cover transition-opacity duration-300 ${
          reducedMotion ? 'opacity-0' : isVideoReady ? 'opacity-100' : 'opacity-0'
        }`}
        style={{ objectPosition }}
      />
    </div>
  );
}
