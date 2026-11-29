'use client';

import React, { Component, ReactNode, useEffect, useState } from 'react';
import { PRODUCT_ASSETS } from '@/config/assets';
import { reportFallbackReady } from '@/lib/preloader';
import { setWebGLFallback } from '@/lib/scrollStore';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export function StudioStillFallback() {
  const { cochleaCap } = PRODUCT_ASSETS;

  // Product stills are shot on pure white. On the charcoal stage they are presented
  // deliberately as a framed studio print rather than cut out.
  return (
    <div
      className="pointer-events-none fixed inset-0 z-[1] flex items-start justify-center overflow-hidden bg-canvas pt-24 md:items-center md:justify-end md:pr-[6vw] md:pt-0"
      aria-hidden="true"
    >
      <figure className="w-[78vw] max-w-[520px] overflow-hidden rounded-[2px] bg-white opacity-90 md:w-[38vw]">
        <picture>
          <source srcSet={cochleaCap.webp} type="image/webp" />
          <img
            src={cochleaCap.png}
            alt=""
            className="h-auto w-full select-none object-contain"
            width={cochleaCap.width}
            height={cochleaCap.height}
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
    setWebGLFallback(true);
    reportFallbackReady();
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
      const supported = Boolean(gl);
      if (gl && 'getExtension' in gl) {
        gl.getExtension('WEBGL_lose_context')?.loseContext();
      }
      setWebglAvailable(supported);
      if (!supported) {
        setWebGLFallback(true);
        reportFallbackReady();
      }
    } catch {
      setWebglAvailable(false);
      setWebGLFallback(true);
      reportFallbackReady();
    }
  }, []);

  if (webglAvailable === false) {
    return <StudioStillFallback />;
  }

  if (webglAvailable === null) {
    return null;
  }

  return <ErrorBoundaryInner>{children}</ErrorBoundaryInner>;
}
