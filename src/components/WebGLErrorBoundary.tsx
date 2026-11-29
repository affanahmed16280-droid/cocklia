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
      className="fixed inset-0 z-[1] pointer-events-none flex items-center justify-end overflow-hidden bg-white"
      aria-hidden="true"
    >
      <div className="relative w-full max-w-[960px] h-full flex items-center justify-center opacity-85 px-6 md:translate-x-[10%]">
        <div className="relative w-full max-w-[620px]">
          <picture>
            <source srcSet="/assets/product/cochlea-cap.webp" type="image/webp" />
            <img
              src="/assets/product/cochlea-cap.png"
              alt="Cochlea Cap hardware"
              className="w-full h-auto object-contain select-none"
              width={1600}
              height={1137}
            />
          </picture>
          <picture>
            <source srcSet="/assets/product/haptic-band.webp" type="image/webp" />
            <img
              src="/assets/product/haptic-band.png"
              alt="Cochlea Cap haptic wristband"
              className="w-[48%] h-auto object-contain select-none ml-auto -mt-20 mr-4"
              width={1600}
              height={1176}
            />
          </picture>
        </div>
      </div>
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
