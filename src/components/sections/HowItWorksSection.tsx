'use client';

import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { CinemaVideo } from '@/components/CinemaVideo';
import { InteractiveTdoaRadar } from '@/components/InteractiveTdoaRadar';
import {
  bodyL,
  bodyM,
  displayL,
  Frame,
  LiveDot,
  SectionLabel,
} from '@/components/ui/primitives';
import {
  AlertDirection,
  scrollState,
  setUIHiwStep,
  setUISection,
  subscribeUI,
} from '@/lib/scrollStore';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const DIRECTION_LABELS: Record<AlertDirection, string> = {
  front: 'Front',
  right: 'Right',
  back: 'Behind',
  left: 'Left',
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

const BUS_NODES = ['INMP441', 'TinyML', 'BLE Link', 'Wristband'];

export function HowItWorksSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const videoMaskRef = useRef<HTMLDivElement>(null);
  const busPathRef = useRef<SVGPathElement>(null);
  const latencyTextRef = useRef<HTMLSpanElement>(null);
  const lastScrollBucketRef = useRef(-1);

  const [activeStep, setActiveStep] = useState(0);
  const [direction, setDirection] = useState<AlertDirection>('right');
  const [azimuth, setAzimuth] = useState(90);

  useEffect(() => {
    return subscribeUI((ui) => {
      setActiveStep(ui.hiwStep);
      setDirection(ui.alertDirection);
      setAzimuth(ui.azimuth);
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

      // Responsive matchMedia timeline driving Signal Bus SVG draw, latency readout & step scrub
      const mm = gsap.matchMedia();
      mm.add('(min-width: 1024px)', () => {
        if (busPathRef.current) {
          const totalLen = busPathRef.current.getTotalLength();
          gsap.set(busPathRef.current, { strokeDasharray: totalLen, strokeDashoffset: totalLen });
        }

        ScrollTrigger.create({
          trigger: '.hiw-grid',
          start: 'top 35%',
          end: 'bottom 65%',
          scrub: 0.35,
          onUpdate: (self) => {
            const bucket = Math.min(3, Math.floor(self.progress * 4));
            if (bucket !== lastScrollBucketRef.current) {
              lastScrollBucketRef.current = bucket;
              setUIHiwStep(bucket);
            }
            if (busPathRef.current) {
              const totalLen = busPathRef.current.getTotalLength();
              busPathRef.current.style.strokeDashoffset = String(totalLen * (1 - self.progress));
            }
            if (latencyTextRef.current) {
              const ms = Math.round(120 + self.progress * 560);
              latencyTextRef.current.textContent = `${String(ms).padStart(3, '0')} ms`;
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
      });

      return () => mm.revert();
    },
    { scope: sectionRef }
  );

  // Subtle clip-path reveal when switching video clips across steps
  useGSAP(
    () => {
      if (!videoMaskRef.current || scrollState.reducedMotion) return;
      gsap.fromTo(
        videoMaskRef.current,
        { clipPath: 'inset(0 0 12% 0)' },
        { clipPath: 'inset(0 0 0% 0)', duration: 0.42, ease: 'power3.out' }
      );
    },
    { dependencies: [activeStep] }
  );

  const dirLabel = DIRECTION_LABELS[direction] ?? 'Right';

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
      metric: `${azimuth}° · ${dirLabel}`,
      status: `${dirLabel} direction (${azimuth}°) isolated`,
      desc: 'On-device TinyML compares microsecond arrival differences across the microphones inside the temple enclosure and isolates where the sound came from without cloud delay.',
    },
    {
      num: '03',
      title: 'Haptic Alert on the wrist',
      sublabel: 'Directional vibration',
      metric: `Wristband · ${dirLabel}`,
      status: `Vibrating for ${dirLabel.toLowerCase()} sector`,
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
        {/* Philosophy Statement & Animated Hardware Signal Bus */}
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

        {/* Scrubbed 4-Node Signal Pipeline Bus */}
        <div className="hiw-reveal mt-8 border border-ink/10 bg-raised px-5 py-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-ink/65">
              On-device signal pipeline
            </span>
            <span className="font-mono text-[11px] text-accent tabular-nums">
              Elapsed pipeline: <span ref={latencyTextRef}>{(activeStep + 1) * 170} ms</span> (&lt; 1 s)
            </span>
          </div>

          <div className="relative mt-4">
            <svg
              viewBox="0 0 800 24"
              className="hidden h-6 w-full sm:block"
              aria-hidden="true"
            >
              <line x1="20" y1="12" x2="780" y2="12" stroke="rgba(245,244,240,0.14)" strokeWidth="1.5" />
              <path
                ref={busPathRef}
                d="M 20 12 L 780 12"
                fill="none"
                stroke="#2FB380"
                strokeWidth="2"
              />
            </svg>
            <ol className="mt-2 grid grid-cols-2 gap-3 sm:mt-1 sm:grid-cols-4">
              {BUS_NODES.map((node, i) => {
                const reached = i <= activeStep;
                return (
                  <li key={node} className="flex items-center gap-2 font-mono text-[11px]">
                    <span
                      aria-hidden="true"
                      className={`h-2 w-2 rounded-full transition-colors ${
                        reached ? 'bg-accent' : 'bg-ink/25'
                      }`}
                    />
                    <span className={reached ? 'text-pure' : 'text-ink/65'}>
                      0{i + 1} · {node}
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>

        {/* Two-Column Workflow + Sticky Hardware Video Stage */}
        <div className="hiw-grid mt-10 grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left: 4 Step Cards + Interactive 360° TDOA & Haptic Radar */}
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
                                isActive ? 'text-accent' : 'text-ink/65'
                              }`}
                            >
                              {step.num}
                            </span>
                            <div>
                              <span
                                className={`block font-display text-[17px] font-medium tracking-[-0.02em] ${
                                  isActive ? 'text-pure' : 'text-ink/75'
                                }`}
                              >
                                {step.title}
                              </span>
                              <span className="mt-0.5 block text-[12px] text-ink/65">
                                {step.sublabel}
                              </span>
                            </div>
                          </div>

                          <span
                            className={`shrink-0 font-mono text-[11px] tabular-nums ${
                              isActive ? 'text-accent' : 'text-ink/65'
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

            {/* Interactive 360° TDOA & Haptic Radar */}
            <InteractiveTdoaRadar activeStatus={current.status} />
          </div>

          {/* Right: Sticky Hardware Close-Up Video Switching by Step */}
          <div className="hiw-reveal order-1 lg:order-2 lg:sticky lg:top-24 lg:col-span-7">
            <figure className="overflow-hidden border border-ink/10 bg-raised">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/10 px-5 py-3.5">
                <div className="flex items-center gap-2.5">
                  <LiveDot active />
                  <span className="font-mono text-[11px] text-ink/85 tabular-nums">
                    STEP {current.num} / 04 · {current.title}
                  </span>
                </div>
                <span className="font-mono text-[11px] text-accent">
                  {currentVideo.badge}
                </span>
              </div>

              <div ref={videoMaskRef} className="overflow-hidden">
                <div className="hiw-video-frame will-change-transform">
                  <CinemaVideo
                    src={currentVideo.src}
                    poster={currentVideo.poster}
                    sizes="(max-width: 1024px) 100vw, 58vw"
                    alt={currentVideo.alt}
                    className="aspect-video w-full"
                  />
                </div>
              </div>

              <figcaption className="flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 px-5 py-3.5 text-[12.5px] text-ink/75">
                <span>
                  Incoming alert simulated at <strong className="font-medium text-pure">{azimuth}° ({dirLabel})</strong> — wrist feedback delivered without screens.
                </span>
                <span className="font-mono text-[11px] text-ink/65 tabular-nums">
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
