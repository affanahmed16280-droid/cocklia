'use client';

import React from 'react';
import { LoadingCurtain } from '@/components/LoadingCurtain';
import { QuietHud } from '@/components/QuietHud';
import { HeroSection } from '@/components/sections/HeroSection';
import { ProblemSection } from '@/components/sections/ProblemSection';
import { HowItWorksSection } from '@/components/sections/HowItWorksSection';
import { ResearchSection } from '@/components/sections/ResearchSection';
import { EngineeringSection } from '@/components/sections/EngineeringSection';
import { CompanionAppSection } from '@/components/sections/CompanionAppSection';
import { RoadmapSection } from '@/components/sections/RoadmapSection';
import { MissionSection } from '@/components/sections/MissionSection';

export default function HomePage() {
  return (
    <>
      <LoadingCurtain />

      <QuietHud />

      <main id="main" className="relative z-10 bg-canvas">
        <HeroSection />
        <ProblemSection />
        <HowItWorksSection />
        <ResearchSection />
        <EngineeringSection />
        <CompanionAppSection />
        <RoadmapSection />
        <MissionSection />
      </main>
    </>
  );
}
