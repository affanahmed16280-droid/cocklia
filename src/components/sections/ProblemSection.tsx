'use client';

import React, { useRef, useState } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import {
  bodyL,
  bodyM,
  displayL,
  Frame,
  HudLabel,
  SectionLabel,
} from '@/components/ui/primitives';
import {
  COCHLEAR_IMPLANT_BLUR_DATA_URL,
  DEAF_VISUAL_BLUR_DATA_URL,
} from '@/lib/imagePlaceholders';
import { scrollState, setUISection } from '@/lib/scrollStore';

gsap.registerPlugin(ScrollTrigger, useGSAP);

type SchematicMode = 'vision' | 'cochlea';

const SENSOR_NODES = [
  { id: 'M1', cx: 180, cy: 50 },
  { id: 'M2', cx: 258, cy: 128 },
  { id: 'M3', cx: 180, cy: 206 },
  { id: 'M4', cx: 102, cy: 128 },
];

export function ProblemSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const count70Ref = useRef<HTMLSpanElement>(null);
  const [schematicMode, setSchematicMode] = useState<SchematicMode>('vision');

  useGSAP(
    () => {
      if (!sectionRef.current) return;

      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top center',
        end: 'bottom center',
        onEnter: () => setUISection(1),
        onEnterBack: () => setUISection(1),
      });

      if (scrollState.reducedMotion) {
        if (count70Ref.current) count70Ref.current.textContent = '70';
        return;
      }

      gsap.from('.prob-line', {
        yPercent: 105,
        opacity: 0,
        duration: 0.95,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.prob-headline',
          start: 'top 82%',
          once: true,
        },
      });

      gsap.from('.prob-reveal', {
        y: 28,
        opacity: 0,
        duration: 0.85,
        stagger: 0.09,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.prob-contrast',
          start: 'top 84%',
          once: true,
        },
      });

      gsap.fromTo(
        '.prob-contrast',
        { y: 18 },
        {
          y: -14,
          ease: 'none',
          scrollTrigger: {
            trigger: '.prob-contrast',
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.45,
          },
        }
      );

      // GSAP ScrollTrigger SVG path-draw choreography on the 360° schematic
      const drawEls = sectionRef.current.querySelectorAll<SVGGeometryElement>('.prob-draw');
      drawEls.forEach((el) => {
        const len = el.getTotalLength ? el.getTotalLength() : 260;
        gsap.set(el, { strokeDasharray: len, strokeDashoffset: len });
      });

      gsap.to('.prob-draw', {
        strokeDashoffset: 0,
        duration: 1.15,
        stagger: 0.14,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: '.prob-schematic',
          start: 'top 80%',
          once: true,
        },
      });

      const counter70 = { val: 0 };
      gsap.to(counter70, {
        val: 70,
        duration: 1.3,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: '.prob-stats',
          start: 'top 84%',
          once: true,
        },
        onUpdate: () => {
          if (count70Ref.current) {
            count70Ref.current.textContent = String(Math.round(counter70.val));
          }
        },
      });
    },
    { scope: sectionRef }
  );

  useGSAP(
    () => {
      if (!sectionRef.current || scrollState.reducedMotion) return;
      if (schematicMode === 'cochlea') {
        gsap.fromTo(
          '.prob-haptic-ring',
          { opacity: 0, scale: 0.86, transformOrigin: '180px 128px' },
          { opacity: 1, scale: 1, duration: 0.5, ease: 'power3.out' }
        );
        gsap.fromTo(
          '.prob-sensor-node',
          { opacity: 0, scale: 0, transformOrigin: 'center center' },
          { opacity: 1, scale: 1, duration: 0.4, stagger: 0.06, ease: 'back.out(1.6)' }
        );
      }
    },
    { scope: sectionRef, dependencies: [schematicMode] }
  );

  const isCochlea = schematicMode === 'cochlea';

  return (
    <section
      ref={sectionRef}
      id="problem"
      aria-labelledby="problem-heading"
      className="relative z-10 border-t border-ink/10 bg-canvas py-24 md:py-36"
    >
      <Frame>
        {/* Opening Human Context */}
        <header className="max-w-[820px]">
          <SectionLabel className="mb-5">The problem</SectionLabel>
          <h2 id="problem-heading" className={`prob-headline ${displayL}`}>
            <span className="reveal-mask">
              <span className="reveal-line prob-line">Vision covers what is ahead.</span>
            </span>
            <span className="reveal-mask">
              <span className="reveal-line prob-line">
                Urban traffic comes from everywhere.
              </span>
            </span>
          </h2>
          <p className={`mt-6 max-w-[58ch] text-pretty ${bodyL}`}>
            Many deaf and severely hard-of-hearing people develop remarkable forward visual
            attention, lip-reading skill, and spatial focus for everything in front of them. Yet
            human eyesight has a physical limit: it cannot watch behind, left, and right at the same
            speed or reliability.
          </p>
        </header>

        {/* Two-Column Editorial Contrast: What they have vs. What is missing */}
        <div className="prob-contrast mt-14 grid grid-cols-1 gap-px border border-ink/10 bg-ink/10 lg:grid-cols-2">
          {/* Column 1: What deaf people already do exceptionally well */}
          <article className="prob-reveal flex flex-col justify-between bg-raised p-7 md:p-10">
            <div>
              <div className="flex items-center justify-between gap-4 border-b border-ink/10 pb-4">
                <HudLabel>What is already strong</HudLabel>
                <HudLabel className="text-ink/80">Forward ~120°</HudLabel>
              </div>

              <figure className="mt-6 max-w-[460px]">
                <div className="relative aspect-[3/2] overflow-hidden border border-ink/10 bg-canvas">
                  <Image
                    src="/assets/story/deaf-visual-communication.jpg"
                    alt="A deaf girl smiling while conversing fluently in sign language, illustrating focused forward visual attention."
                    width={547}
                    height={365}
                    sizes="(max-width: 1024px) 100vw, 460px"
                    quality={78}
                    loading="lazy"
                    placeholder="blur"
                    blurDataURL={DEAF_VISUAL_BLUR_DATA_URL}
                    className="h-full w-full object-cover object-center contrast-[1.03] brightness-[0.93] saturate-[0.82]"
                  />
                </div>
                <figcaption className="mt-3 text-[12.5px] leading-relaxed text-ink/65">
                  Forward visual attention, sign language, and lip-reading.
                </figcaption>
              </figure>

              <h3 className="mt-7 font-display text-[clamp(1.45rem,2.4vw,2rem)] font-medium leading-[1.1] tracking-display text-pure">
                Exceptional forward awareness
              </h3>
              <p className={`mt-3 max-w-[46ch] ${bodyM}`}>
                In face-to-face conversation and open sightlines, deaf individuals notice subtle
                motion, facial expression, and intent ahead of them with real precision. Sight is
                already a sharp, reliable instrument for everything inside its frame.
              </p>
            </div>

            <div className="mt-8 flex items-center justify-between border-t border-ink/10 pt-4 text-[12.5px]">
              <span className="text-ink/65">Forward visual field</span>
              <span className="font-mono text-[11.5px] text-ink tabular-nums">
                Covered reliably by sight
              </span>
            </div>
          </article>

          {/* Column 2: Where the physical limit begins (+ interactive Cochlea 360° toggle) */}
          <article className="prob-reveal flex flex-col justify-between bg-raised p-7 md:p-10">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/10 pb-4">
                <HudLabel>Where the limit begins</HudLabel>
                <div
                  className="inline-flex rounded-full border border-ink/15 bg-canvas p-0.5"
                  role="group"
                  aria-label="Field of awareness comparison mode"
                >
                  <button
                    type="button"
                    onClick={() => setSchematicMode('vision')}
                    aria-pressed={!isCochlea}
                    className={`rounded-full px-3 py-1 text-[11px] font-medium transition-colors ${
                      !isCochlea ? 'bg-pure text-canvas' : 'text-ink/70 hover:text-pure'
                    }`}
                  >
                    Vision only (~120°)
                  </button>
                  <button
                    type="button"
                    onClick={() => setSchematicMode('cochlea')}
                    aria-pressed={isCochlea}
                    className={`rounded-full px-3 py-1 text-[11px] font-medium transition-colors ${
                      isCochlea ? 'bg-accent text-canvas' : 'text-ink/70 hover:text-pure'
                    }`}
                  >
                    With Cochlea Cap (360°)
                  </button>
                </div>
              </div>

              {/* Clean Architectural Top-Down 360° Field-of-View Schematic */}
              <figure className="prob-schematic mt-6 max-w-[460px]">
                <div className="flex aspect-[3/2] items-center justify-center border border-ink/10 bg-canvas p-4">
                  <svg
                    viewBox="0 0 360 240"
                    className="h-full w-full"
                    role="img"
                    aria-label={
                      isCochlea
                        ? 'Top-down diagram showing 120 degrees covered by vision plus full 360-degree haptic coverage delivered by four INMP441 MEMS sensors on Cochlea Cap.'
                        : 'Top-down spatial awareness diagram showing approximately 120 degrees covered forward by vision, and approximately 240 degrees behind, left, and right outside direct line of sight.'
                    }
                  >
                    {/* Outer 360 perimeter */}
                    <circle
                      cx="180"
                      cy="128"
                      r="78"
                      fill="none"
                      stroke={isCochlea ? 'rgba(47, 179, 128, 0.25)' : 'rgba(245, 244, 240, 0.24)'}
                      strokeWidth="1.2"
                      strokeDasharray={isCochlea ? 'none' : '4 4'}
                    />
                    <circle
                      cx="180"
                      cy="128"
                      r="44"
                      fill="none"
                      stroke="rgba(245, 244, 240, 0.12)"
                      strokeWidth="1"
                    />

                    {/* Full 360° emerald touch coverage ring when toggled */}
                    {isCochlea && (
                      <g className="prob-haptic-ring">
                        <circle
                          cx="180"
                          cy="128"
                          r="78"
                          fill="rgba(47, 179, 128, 0.07)"
                          stroke="#2FB380"
                          strokeWidth="1.8"
                        />
                        {SENSOR_NODES.map((n) => (
                          <g key={n.id} className="prob-sensor-node">
                            <circle cx={n.cx} cy={n.cy} r="4.5" fill="#2FB380" />
                            <circle cx={n.cx} cy={n.cy} r="8" stroke="#2FB380" strokeOpacity="0.4" strokeWidth="1" />
                          </g>
                        ))}
                      </g>
                    )}

                    {/* Forward ~120° visual cone pointing upward */}
                    <path
                      d="M 180 128 L 112.4 89 A 78 78 0 0 1 247.6 89 Z"
                      fill="rgba(245, 244, 240, 0.1)"
                      stroke="rgba(245, 244, 240, 0.72)"
                      strokeWidth="1.2"
                      className="prob-draw"
                    />

                    {/* Incoming traffic sound arcs from behind-right */}
                    <path
                      d="M 256 172 A 86 86 0 0 1 224 202"
                      fill="none"
                      stroke="#2FB380"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      className="prob-draw animate-[wave-pulse_2.4s_ease-in-out_infinite]"
                      style={{ animationDelay: '0s' }}
                    />
                    <path
                      d="M 270 179 A 102 102 0 0 1 232 215"
                      fill="none"
                      stroke="#2FB380"
                      strokeWidth="1.3"
                      strokeOpacity="0.7"
                      strokeLinecap="round"
                      className="prob-draw animate-[wave-pulse_2.4s_ease-in-out_infinite]"
                      style={{ animationDelay: '0.35s' }}
                    />
                    <path
                      d="M 284 186 A 118 118 0 0 1 240 228"
                      fill="none"
                      stroke="#2FB380"
                      strokeWidth="1"
                      strokeOpacity="0.45"
                      strokeLinecap="round"
                      className="animate-[wave-pulse_2.4s_ease-in-out_infinite]"
                      style={{ animationDelay: '0.7s' }}
                    />

                    {/* Person center marker */}
                    <circle cx="180" cy="128" r="6" fill="#FFFFFF" />
                    <path d="M 180 116 L 176 122 L 184 122 Z" fill="#FFFFFF" />

                    {/* Contrast-verified SVG labels */}
                    <text
                      x="180"
                      y="32"
                      textAnchor="middle"
                      fill="#F5F4F0"
                      fontSize="10.5"
                      fontFamily="var(--font-mono), monospace"
                    >
                      VISION · ~120° AHEAD
                    </text>
                    <text
                      x="58"
                      y="132"
                      textAnchor="middle"
                      fill="rgba(245,244,240,0.68)"
                      fontSize="10"
                      fontFamily="var(--font-mono), monospace"
                    >
                      LEFT
                    </text>
                    <text
                      x="302"
                      y="132"
                      textAnchor="middle"
                      fill="rgba(245,244,240,0.68)"
                      fontSize="10"
                      fontFamily="var(--font-mono), monospace"
                    >
                      RIGHT
                    </text>
                    <text
                      x="180"
                      y="224"
                      textAnchor="middle"
                      fill={isCochlea ? '#2FB380' : 'rgba(245,244,240,0.68)'}
                      fontSize="10"
                      fontFamily="var(--font-mono), monospace"
                    >
                      {isCochlea ? '360° TOUCH · COVERED < 1 s' : 'BEHIND · NO VISUAL CUE'}
                    </text>
                  </svg>
                </div>
                <figcaption className="mt-3 text-[12.5px] leading-relaxed text-ink/65" aria-live="polite">
                  {isCochlea
                    ? 'Four INMP441 sensors + on-device TinyML map rear and lateral sounds above 95 dB to wrist vibration.'
                    : 'Vision stops at peripheral edges; traffic approaches across 360°.'}
                </figcaption>
              </figure>

              <h3 className="mt-7 font-display text-[clamp(1.45rem,2.4vw,2rem)] font-medium leading-[1.1] tracking-display text-pure">
                The blind zones around you
              </h3>
              <p className={`mt-3 max-w-[46ch] ${bodyM}`}>
                On busy streets like those in Dhaka — where buses, motorcycles, rickshaws, and
                horns share narrow lanes — danger often arrives from behind, left, or right. Without
                auditory 360° awareness, crossing or walking beside traffic requires constant neck
                turns and still leaves sudden blind spots.
              </p>
            </div>

            <div className="mt-8 flex items-center justify-between border-t border-ink/10 pt-4 text-[12.5px]">
              <span className="text-ink/65">Behind, left &amp; right</span>
              <span className="font-mono text-[11.5px] text-accent tabular-nums">
                {isCochlea ? 'Covered by wrist touch' : 'Outside line of sight'}
              </span>
            </div>
          </article>
        </div>

        {/* Three Human Reality & Access Numbers */}
        <div
          className="prob-stats mt-10 grid grid-cols-1 gap-px border border-ink/10 bg-ink/10 md:grid-cols-3"
          role="list"
        >
          <article className="flex flex-col justify-between bg-raised p-7 md:p-10" role="listitem">
            <HudLabel>Global population</HudLabel>
            <div className="my-8">
              <p className="font-display text-[clamp(3.4rem,6vw,5.4rem)] font-medium leading-[0.88] tracking-tightest text-pure tabular-nums">
                <span ref={count70Ref}>70</span>
                <span className="text-ink/55">M</span>
              </p>
            </div>
            <p className="text-[14.5px] leading-relaxed text-ink/75 md:text-[15.5px]">
              70 million people worldwide are deaf or severely hard of hearing, navigating daily
              environments built around sound.
            </p>
          </article>

          <article className="flex flex-col justify-between bg-raised p-7 md:p-10" role="listitem">
            <HudLabel>Cochlear implant barrier</HudLabel>
            <div className="my-6">
              <p className="font-display text-[clamp(2.6rem,4.6vw,4.1rem)] font-medium leading-[0.92] tracking-tightest text-pure tabular-nums">
                ≈ 1 Cr 23L
              </p>
              <p className="mt-2 font-mono text-[11.5px] text-ink/70">
                ≈ 1 crore 23 lakh BDT minimum
              </p>

              <div className="mt-5 max-w-[320px] overflow-hidden border border-ink/10 bg-canvas">
                <div className="relative aspect-[16/10] w-full overflow-hidden">
                  <Image
                    src="/assets/story/cochlear-implant-context.webp"
                    alt="A child wearing a cochlear implant focusing forward during guided speech practice."
                    width={650}
                    height={442}
                    sizes="(max-width: 1024px) 100vw, 320px"
                    quality={78}
                    loading="lazy"
                    placeholder="blur"
                    blurDataURL={COCHLEAR_IMPLANT_BLUR_DATA_URL}
                    className="h-full w-full object-cover object-center contrast-[1.03] brightness-[0.92] saturate-[0.8]"
                  />
                </div>
              </div>
            </div>
            <p className="text-[14.5px] leading-relaxed text-ink/75 md:text-[15.5px]">
              The minimum cost of a cochlear implant, alongside{' '}
              <strong className="font-medium text-pure">highly invasive neurosurgery</strong>.
            </p>
          </article>

          <article className="flex flex-col justify-between bg-raised p-7 md:p-10" role="listitem">
            <HudLabel>Practical access</HudLabel>
            <div className="my-8">
              <p className="font-display text-[clamp(2.6rem,4.6vw,4.1rem)] font-medium leading-[0.92] tracking-tightest text-pure">
                Out of reach
              </p>
            </div>
            <p className="text-[14.5px] leading-relaxed text-ink/75 md:text-[15.5px]">
              Most people cannot access this surgical path — leaving everyday directional street
              safety unresolved for millions.
            </p>
          </article>
        </div>
      </Frame>
    </section>
  );
}
