'use client';

import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ScrollSection } from '@/components/layout/ScrollSection';
import { useSmoothScroll } from '@/components/SmoothScrollProvider';
import { bodyL, displayL, Eyebrow, Frame, HudLabel, LiveDot } from '@/components/ui/primitives';
import { SECTION_BY_ID } from '@/config/sections';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const FINDINGS = [
  {
    value: '95',
    unit: 'dB',
    label: 'Alert threshold',
    body: 'Everyday street noise stays below it. Horns and sirens cross it.',
  },
  {
    value: '< 1',
    unit: 's',
    label: 'Sound to wrist',
    body: 'From detection to vibration — fast enough to turn and look.',
  },
  {
    value: 'Dhaka',
    unit: '',
    label: 'Field-tested',
    body: 'Tested on real streets in one of the world’s most crowded cities.',
  },
];

export interface ResearchSectionProps {
  headerSlot?: React.ReactNode;
  monitorSlot?: React.ReactNode;
  findingsSlot?: React.ReactNode;
  paperSlot?: React.ReactNode;
}

export function ResearchSection({ headerSlot, monitorSlot, findingsSlot, paperSlot }: ResearchSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [alert, setAlert] = useState(false);
  const { reducedMotion } = useSmoothScroll();
  const meta = SECTION_BY_ID.research;

  useGSAP(
    () => {
      if (!sectionRef.current || reducedMotion) return;
      gsap.from('.res-reveal', {
        y: 32,
        opacity: 0,
        duration: 1.3,
        stagger: 0.1,
        ease: 'expo.out',
        scrollTrigger: { trigger: sectionRef.current, start: 'top 72%', once: true },
      });
    },
    { scope: sectionRef, dependencies: [reducedMotion], revertOnUpdate: true }
  );

  // Illustrative acoustic monitor: ambient noise stays under the 95 dB line, hazards cross it.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const N = 240;
    const data: number[] = [];
    let level = 68;
    let event = 0;
    let peak = 0;
    let cooldown = 90;
    let tick = 0;

    const next = () => {
      level += (Math.random() - 0.5) * 4.6 + (68 - level) * 0.05;
      level = Math.max(52, Math.min(84, level));
      let v = level + Math.sin(tick * 0.31) * 1.6;
      if (event > 0) {
        const k = Math.sin((1 - event / 44) * Math.PI);
        v = Math.max(v, level + (peak - level) * k);
        event--;
      } else if (--cooldown <= 0) {
        event = 44;
        peak = 100 + Math.random() * 8;
        cooldown = 150 + Math.random() * 110;
      }
      tick++;
      return Math.max(40, Math.min(118, v));
    };
    for (let i = 0; i < N; i++) data.push(next());

    let w = 0;
    let h = 0;
    let raf = 0;
    let running = false;
    let lastAlert = false;
    const PAD_TOP = 18;
    const yOf = (db: number) => PAD_TOP + (h - PAD_TOP) * (1 - (db - 30) / 90);

    const draw = () => {
      if (!w || !h) return;
      ctx.clearRect(0, 0, w, h);

      // Grid
      ctx.strokeStyle = 'rgba(245,244,240,0.05)';
      ctx.lineWidth = 1;
      for (let d = 40; d <= 120; d += 20) {
        const y = Math.round(yOf(d)) + 0.5;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // Threshold
      const thY = Math.round(yOf(95)) + 0.5;
      ctx.setLineDash([2, 4]);
      ctx.strokeStyle = 'rgba(245,244,240,0.45)';
      ctx.beginPath();
      ctx.moveTo(0, thY);
      ctx.lineTo(w, thY);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = '500 10px ui-monospace, monospace';
      ctx.textAlign = 'right';
      ctx.fillStyle = 'rgba(245,244,240,0.55)';
      ctx.fillText('95 dB · ALERT THRESHOLD', w - 4, thY - 8);

      // Signal
      const step = w / (N - 1);
      ctx.lineWidth = 1.25;
      ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(245,244,240,0.55)';
      ctx.beginPath();
      data.forEach((d, i) => (i === 0 ? ctx.moveTo(0, yOf(d)) : ctx.lineTo(i * step, yOf(d))));
      ctx.stroke();

      // Breaches — the only accent in the chart
      ctx.strokeStyle = '#5FB3A3';
      ctx.lineWidth = 1.75;
      for (let i = 1; i < N; i++) {
        if (data[i] >= 95 || data[i - 1] >= 95) {
          ctx.beginPath();
          ctx.moveTo((i - 1) * step, yOf(data[i - 1]));
          ctx.lineTo(i * step, yOf(data[i]));
          ctx.stroke();
        }
      }

      const last = data[N - 1];
      const isAlert = last >= 95;
      ctx.fillStyle = isAlert ? '#5FB3A3' : '#F5F4F0';
      ctx.beginPath();
      ctx.arc(w - 2, yOf(last), 2.5, 0, Math.PI * 2);
      ctx.fill();

      if (isAlert !== lastAlert) {
        lastAlert = isAlert;
        setAlert(isAlert);
      }
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = rect.width;
      h = rect.height;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    if (reducedMotion) return () => window.removeEventListener('resize', resize);

    let acc = 0;
    let prev = 0;
    const loop = (ts: number) => {
      if (!running) return;
      acc += Math.min(80, ts - (prev || ts));
      prev = ts;
      while (acc >= 34) {
        data.shift();
        data.push(next());
        acc -= 34;
      }
      draw();
      raf = requestAnimationFrame(loop);
    };
    const obs = new IntersectionObserver(
      ([entry]) => {
        running = entry.isIntersecting;
        if (running) {
          prev = 0;
          raf = requestAnimationFrame(loop);
        } else cancelAnimationFrame(raf);
      },
      { threshold: 0.1 }
    );
    obs.observe(canvas);

    return () => {
      obs.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [reducedMotion]);

  return (
    <ScrollSection
      ref={sectionRef}
      sectionId="research"
      ariaLabelledBy="research-heading"
      className="relative z-10 bg-canvas py-32 md:py-48"
    >
      <Frame>
        {headerSlot ?? (
          <header className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <Eyebrow index={meta.num} label="Research & feasibility" className="res-reveal mb-10" />
              <h2 id="research-heading" className={`res-reveal ${displayL}`}>
                Tested where it’s hardest.
                <span className="block text-ink/35">The streets of Dhaka.</span>
              </h2>
            </div>
            <p className={`res-reveal lg:col-span-4 ${bodyL}`}>
              A threshold only works if it ignores the city and catches the danger. So we tested it
              on the street, where it has to work.
            </p>
          </header>
        )}

        {monitorSlot ?? (
          <figure className="res-reveal mt-20 md:mt-28">
            <div className="flex items-center justify-between gap-4 border-t border-ink/[0.12] pt-4">
              <HudLabel>Acoustic monitor · illustrative</HudLabel>
              <span className="flex items-center gap-2.5 font-mono text-[10.5px] uppercase tracking-hud text-ink/60">
                <LiveDot active={alert} />
                <span className="tabular-nums">{alert ? 'Hazard · alert fired' : 'Street noise · ignored'}</span>
              </span>
            </div>
            <div className="relative mt-6 h-[220px] md:h-[320px]">
              <canvas
                ref={canvasRef}
                className="h-full w-full"
                role="img"
                aria-label="Illustrative chart: everyday street noise stays below the 95 dB threshold and is ignored; loud hazards such as horns cross it and trigger an alert."
              />
            </div>
            <div className="h-px w-full bg-ink/[0.08]" />
          </figure>
        )}

        {findingsSlot ?? (
          <dl className="mt-20 grid grid-cols-1 md:mt-28 md:grid-cols-3">
            {FINDINGS.map((f, i) => (
              <div
                key={f.label}
                className={`res-reveal border-t border-ink/[0.12] py-8 md:py-10 ${
                  i > 0 ? 'md:border-l md:pl-10' : 'md:pr-10'
                } ${i === 1 ? 'md:pr-10' : ''}`}
              >
                <dt>
                  <HudLabel>{f.label}</HudLabel>
                </dt>
                <dd className="mt-6">
                  <span className="font-display text-[clamp(3rem,5.5vw,5rem)] font-medium leading-none tracking-tightest text-ink tabular-nums">
                    {f.value}
                  </span>
                  {f.unit ? (
                    <span className="ml-2 font-display text-[22px] font-medium tracking-[-0.02em] text-ink/35">
                      {f.unit}
                    </span>
                  ) : null}
                  <p className="mt-5 max-w-[32ch] text-[15px] leading-relaxed text-ink/55">{f.body}</p>
                </dd>
              </div>
            ))}
          </dl>
        )}

        {paperSlot ?? null}
      </Frame>
    </ScrollSection>
  );
}
