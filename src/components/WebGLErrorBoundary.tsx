'use client';

import React, { Component, ReactNode, useEffect, useState } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export function StudioStillFallback() {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-[1] flex items-start justify-center overflow-hidden bg-canvas pt-24 md:items-center md:justify-end md:pr-[6vw] md:pt-0"
      aria-hidden="true"
    >
      <figure className="w-[78vw] max-w-[520px] overflow-hidden rounded-[2px] bg-white opacity-90 md:w-[38vw]">
        <picture>
          <source srcSet="/assets/product/cochlea-cap.webp" type="image/webp" />
          <img
            src="/assets/product/cochlea-cap.png"
            alt="Cochlea Cap hardware"
            className="h-auto w-full select-none object-contain"
            width={1400}
            height={1045}
          />
        </picture>
      </figure>
    </div>
  );
}

class ErrorBoundaryInner extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch() {
    // Gracefully fall back to studio stills without surfacing a crash
  }

  render() {
    if (this.state.hasError) {
      return <StudioStillFallback />;
    }
    return this.props.children;
  }
}

export function WebGLErrorBoundary({ children }: Props) {
  const [webglAvailable, setWebglAvailable] = useState<boolean | null>(null);

  useEffect(() => {
    try {
      const canvas = document.createElement('canvas');
      const gl =
        canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: false }) ||
        canvas.getContext('webgl', { failIfMajorPerformanceCaveat: false });
      setWebglAvailable(Boolean(gl));
    } catch {
      setWebglAvailable(false);
    }
  }, []);

  if (webglAvailable === false) {
    return <StudioStillFallback />;
  }

  // While checking (SSR + initial tick), render fallback container cleanly without mismatch,
  // or render children once mounted.
  if (webglAvailable === null) {
    return null;
  }

  return <ErrorBoundaryInner>{children}</ErrorBoundaryInner>;
}
