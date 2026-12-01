'use client';

import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { CinemaVideo } from '@/components/CinemaVideo';
import {
  bodyL,
  bodyM,
  displayL,
  Frame,
  HudLabel,
  LiveDot,
  SectionLabel,
} from '@/components/ui/primitives';
import {
  AlertDirection,
  scrollState,
  setAlertDirection,
  setUIHiwStep,
  setUISection,
  subscribeUI,
} from '@/lib/scrollStore';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const DIRECTIONS: { id: AlertDirection; label: string }[] = [
  { id: 'right', label: 'Right' },
  { id: 'back', label: 'Behind' },
  { id: 'left', label: 'Left' },
  { id: 'front', label: 'Front' },
];

const SECTOR_PATHS: Record<AlertDirection, string> = {
  front: 'M 14 14 L 5.5 5.5 A 12 12 0 0 1 22.5 5.5 Z',
  right: 'M 14 14 L 22.5 5.5 A 12 12 0 0 1 22.5 22.5 Z',
  back: 'M 14 14 L 22.5 22.5 A 12 12 0 0 1 5.5 22.5 Z',
  left: 'M 14 14 L 5.5 22.5 A 12 12 0 0 1 5.5 5.5 Z',
};

const PULSE_DOTS: Record<AlertDirection, { cx: number; cy: number }> = {
  front: { cx: 14, cy: 3.5 },
  right: { cx: 24.5, cy: 14 },
  back: { cx: 14, cy: 24.5 },
  left: { cx: 3.5, cy: 14 },
};

const STEP_VIDEOS = [
  {
    src: '/assets/video/mems-closeup.mp4',
    poster: '/assets/video/mems-poster.webp',
    alt: 'Close-up of INMP441 MEMS microphone PCB mounted cleanly on Cochlea Cap fabric',
    badge: 'INMP441 MEMS · 95 dB capture',
  },
  {
    src: '/assets/video/mems-closeup.mp4',
    poster: '/assets/video/mems-poster.webp',
    alt: 'Braided interconnect feeding the temple-mounted TinyML compute enclosure',
    badge: 'On-device TinyML · TDOA localization',
  },
  {
    src: '/assets/video/wristband-closeup.mp4',
    poster: '/assets/video/wristband-poster.webp',
    alt: 'Close-up of the companion Cochlea Cap haptic wristband vibrating on alert',
    badge: 'Wristband · Directional touch alert',
  },
  {
    src: '/assets/video/overview-system.mp4',
    poster: '/assets/video/overview-poster.webp',
    alt: 'Complete Cochlea Cap and haptic wristband system working together',
    badge: 'Full 360° system · <1s response',
  },
];

function MiniDirectionDial({ direction }: { direction: AlertDirection }) {
  const pulse = PULSE_DOTS[direction];
  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <circle
        cx="14"
        cy="14"
        r="12"
        stroke="#2FB380"
        strokeOpacity="0.45"
        strokeWidth="1"
        className="animate-[wave-pulse_1.8s_ease-in-out_infinite]"
      />
      <circle cx="14" cy="14" r="6" stroke="rgba(245,244,240,0.08)" strokeWidth="1" />
      <path d={SECTOR_PATHS[direction]} fill="rgba(47,179,128,0.28)" />
      <circle cx="14" cy="14" r="1.5" fill="#F5F4F0" />
      <circle cx={pulse.cx} cy={pulse.cy} r="2.2" fill="#2FB380" />
    </svg>
  );
}

export function HowItWorksSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const lastScrollBucketRef = useRef(-1);
  const [activeStep, setActiveStep] = useState(0);
  const [direction, setDirection] = useState<AlertDirection>('right');

  useEffect(() => {
    return subscribeUI((ui) => {
      setActiveStep(ui.hiwStep);
      setDirection(ui.alertDirection);
    });
  }, []);

  useGSAP(
    () => {
      if (!sectionRef.current) return;

      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top center',
        end: 'bottom center',
        onEnter: () => setUISection(2),
        onEnterBack: () => setUISection(2),
      });

      if (scrollState.reducedMotion) return;

      gsap.from('.hiw-reveal', {
        y: 24,
        opacity: 0,
        duration: 0.8,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 78%',
          once: true,
        },
      });

      ScrollTrigger.create({
        trigger: '.hiw-grid',
        start: 'top 35%',
        end: 'bottom 65%',
        onUpdate: (self) => {
          const bucket = Math.min(3, Math.floor(self.progress * 4));
          if (bucket !== lastScrollBucketRef.current) {
            lastScrollBucketRef.current = bucket;
            setUIHiwStep(bucket);
          }
        },
      });

      gsap.to('.hiw-progress-bar', {
        scaleY: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: '.hiw-grid',
          start: 'top 35%',
          end: 'bottom 65%',
          scrub: 0.35,
        },
      });

      gsap.fromTo(
        '.hiw-video-frame',
        { scale: 1.05 },
        {
          scale: 1.0,
          ease: 'none',
          scrollTrigger: {
            trigger: '.hiw-grid',
            start: 'top 75%',
            end: 'bottom 40%',
            scrub: 0.45,
          },
        }
      );
    },
    { scope: sectionRef }
  );

  const dirLabel = DIRECTIONS.find((d) => d.id === direction)?.label ?? 'Right';

  const steps = [
    {
      num: '01',
      title: 'Sound Detected',
      sublabel: 'INMP441 MEMS microphones',
      metric: '95 dB trigger',
      status: '95 dB threshold crossed',
      desc: 'Four INMP441 MEMS microphones around the cap monitor ambient street sound continuously. When a horn, approaching engine, or siren crosses 95 dB, capture triggers immediately.',
    },
    {
      num: '02',
      title: 'Direction Calculated',
      sublabel: 'On-device TinyML',
      metric: `${dirLabel} quadrant`,
      status: `${dirLabel} direction isolated`,
      desc: 'On-device TinyML compares microsecond arrival differences across the microphones inside the temple enclosure and isolates where the sound came from without cloud delay.',
    },
    {
      num: '03',
      title: 'Haptic Alert on the wrist',
      sublabel: 'Directional vibration',
      metric: `Wristband · ${dirLabel}`,
      status: `Vibrating on ${dirLabel.toLowerCase()} side`,
      desc: `The companion wristband vibrates firmly for your ${dirLabel.toLowerCase()} side. No screen to check, no audio cue required — pure touch cuts through traffic distraction.`,
    },
    {
      num: '04',
      title: 'User can respond',
      sublabel: 'Sound to safety in < 1 s',
      metric: '360° · <1s',
      status: '360° response < 1 s',
      desc: 'You glance toward the indicated direction in under a second, bring the hazard into your visual field, and step clear safely.',
    },
  ];

  const current = steps[activeStep] ?? steps[0];
  const currentVideo = STEP_VIDEOS[activeStep] ?? STEP_VIDEOS[0];

  return (
    <section
      ref={sectionRef}
      id="how-it-works"
      aria-labelledby="hiw-heading"
      className="relative z-10 border-t border-ink/10 bg-canvas py-24 md:py-36"
    >
      <Frame>
        {/* Philosophy Statement & Emphasized Claim */}
        <header className="hiw-reveal grid grid-cols-1 gap-8 border-b border-ink/10 pb-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <SectionLabel className="mb-5">Our approach · How it works</SectionLabel>
            <h2 id="hiw-heading" className={displayL}>
              Cochlea Cap does not try to restore hearing.
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className={`text-pretty ${bodyL}`}>
              It extends the strengths deaf people already have — delivering clear directional
              awareness through the sense of touch.
            </p>
            <p className="mt-4 font-mono text-[12px] tracking-[0.04em] text-accent">
              Sound to safety in under a second. No screen needed — pure touch.
            </p>
          </div>
        </header>

        {/* Two-Column Workflow + Sticky Hardware Video Stage */}
        <div className="hiw-grid mt-12 grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left: 4 Step Cards + Interactive Direction Simulator */}
          <div className="hiw-reveal order-2 space-y-6 lg:order-1 lg:col-span-5">
            <div className="relative border border-ink/15 bg-canvas">
              <div
                aria-hidden="true"
                className="hiw-progress-bar pointer-events-none absolute inset-y-0 left-0 z-10 w-[2px] origin-top bg-accent"
                style={{ transform: 'scaleY(0)' }}
              />
              <ol className="divide-y divide-ink/10" aria-label="Four detection steps">
                {steps.map((step, idx) => {
                  const isActive = activeStep === idx;
                  return (
                    <li key={step.num}>
                      <button
                        type="button"
                        onClick={() => setUIHiwStep(idx)}
                        aria-current={isActive ? 'step' : undefined}
                        className={`w-full px-5 py-4 text-left transition-colors duration-300 ${
                          isActive ? 'bg-raised' : 'hover:bg-raised/60'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-baseline gap-3">
                            <span
                              className={`font-mono text-[11px] tabular-nums ${
                                isActive ? 'text-accent' : 'text-ink/40'
                              }`}
                            >
                              {step.num}
                            </span>
                            <div>
                              <span
                                className={`block font-display text-[17px] font-medium tracking-[-0.02em] ${
                                  isActive ? 'text-pure' : 'text-ink/65'
                                }`}
                              >
                                {step.title}
                              </span>
                              <span className="mt-0.5 block text-[12px] text-ink/45">
                                {step.sublabel}
                              </span>
                            </div>
                          </div>

                          <span
                            className={`shrink-0 font-mono text-[11px] tabular-nums ${
                              isActive ? 'text-accent' : 'text-ink/40'
                            }`}
                          >
                            {step.metric}
                          </span>
                        </div>

                        {isActive && (
                          <p className={`mt-3 text-pretty ${bodyM}`}>{step.desc}</p>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>

            {/* Interactive Direction Simulator */}
            <div className="border border-ink/15 bg-raised p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <HudLabel>Test alert direction</HudLabel>
                <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Test sound direction">
                  {DIRECTIONS.map((d) => {
                    const selected = direction === d.id;
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => setAlertDirection(d.id)}
                        aria-pressed={selected}
                        className={`rounded-full px-3 py-1 text-[12px] font-medium transition-colors ${
                          selected
                            ? 'bg-pure text-canvas'
                            : 'text-ink/60 hover:bg-ink/10 hover:text-pure'
                        }`}
                      >
                        {d.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-ink/10 pt-3.5 text-[12px]">
                <div className="flex items-center gap-3">
                  <MiniDirectionDial direction={direction} />
                  <span className="text-ink/75">{current.status}</span>
                </div>
                <span className="font-mono text-[11px] text-accent tabular-nums">
                  &lt; 1 s response
                </span>
              </div>
            </div>
          </div>

          {/* Right: Sticky Hardware Close-Up Video Switching by Step */}
          <div className="hiw-reveal order-1 lg:order-2 lg:sticky lg:top-24 lg:col-span-7">
            <figure className="overflow-hidden border border-ink/10 bg-raised">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/10 px-5 py-3.5">
                <div className="flex items-center gap-2.5">
                  <LiveDot active />
                  <span className="font-mono text-[11px] text-ink/75 tabular-nums">
                    STEP {current.num} / 04 · {current.title}
                  </span>
                </div>
                <span className="font-mono text-[11px] text-accent">
                  {currentVideo.badge}
                </span>
              </div>

              <div className="overflow-hidden">
                <div className="hiw-video-frame will-change-transform">
                  <CinemaVideo
                    src={currentVideo.src}
                    poster={currentVideo.poster}
                    alt={currentVideo.alt}
                    className="aspect-video w-full"
                  />
                </div>
              </div>

              <figcaption className="flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 px-5 py-3.5 text-[12.5px] text-ink/60">
                <span>
                  Incoming alert simulated from <strong className="font-medium text-pure">{dirLabel}</strong> — wrist feedback delivered without screens.
                </span>
                <span className="font-mono text-[11px] text-ink/45 tabular-nums">
                  95 dB threshold
                </span>
              </figcaption>
            </figure>
          </div>
        </div>
      </Frame>
    </section>
  );
}
