'use client';

import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { LoadingCurtain } from '@/components/LoadingCurtain';
import { QuietHud } from '@/components/QuietHud';
import { WebGLErrorBoundary } from '@/components/WebGLErrorBoundary';
import { HeroSection } from '@/components/sections/HeroSection';
import { ProblemSection } from '@/components/sections/ProblemSection';
import { HowItWorksSection } from '@/components/sections/HowItWorksSection';
import { ResearchSection } from '@/components/sections/ResearchSection';
import { EngineeringSection } from '@/components/sections/EngineeringSection';
import { RoadmapSection } from '@/components/sections/RoadmapSection';
import { MissionSection } from '@/components/sections/MissionSection';
import { scrollState, subscribeUI } from '@/lib/scrollStore';

const StudioCanvas = dynamic(
  () => import('@/components/three/StudioCanvas').then((m) => m.StudioCanvas),
  { ssr: false }
);

export default function HomePage() {
  const [inspectMode, setInspectMode] = useState(false);

  useEffect(() => {
    const unsub = subscribeUI((ui) => {
      setInspectMode(ui.inspectMode);
    });

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      scrollState.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      scrollState.pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };

    const onPointerLeave = () => {
      scrollState.pointer.x = 0;
      scrollState.pointer.y = 0;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave);

    return () => {
      unsub();
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  return (
    <>
      <LoadingCurtain />

      {/* Fixed full-viewport 3D hardware studio scene behind semantic HTML sections */}
      <WebGLErrorBoundary>
        <StudioCanvas />
      </WebGLErrorBoundary>

      <QuietHud />

      <main
        id="main"
        aria-hidden={inspectMode}
        className={`relative z-10 transition-opacity duration-500 ${
          inspectMode ? 'pointer-events-none opacity-0' : 'opacity-100'
        }`}
      >
        <HeroSection />
        <ProblemSection />
        <HowItWorksSection />
        <ResearchSection />
        <EngineeringSection />
        <RoadmapSection />
        <MissionSection />
      </main>
    </>
  );
}
