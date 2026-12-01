'use client';

import React from 'react';
import { LoadingCurtain } from '@/components/LoadingCurtain';
import { QuietHud } from '@/components/QuietHud';
import { ScrollVideoCanvas } from '@/components/ScrollVideoCanvas';
import { HeroSection } from '@/components/sections/HeroSection';
import { ProblemSection } from '@/components/sections/ProblemSection';
import { HowItWorksSection } from '@/components/sections/HowItWorksSection';
import { ResearchSection } from '@/components/sections/ResearchSection';
import { EngineeringSection } from '@/components/sections/EngineeringSection';
import { RoadmapSection } from '@/components/sections/RoadmapSection';
import { MissionSection } from '@/components/sections/MissionSection';

export default function HomePage() {
  return (
    <>
      <LoadingCurtain />

      {/* Fixed full-viewport scroll-scrubbed product canvas behind semantic HTML sections */}
      <ScrollVideoCanvas />

      <QuietHud />

      <main id="main" className="relative z-10">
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
