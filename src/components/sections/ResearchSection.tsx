'use client';

import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { bodyL, displayL, Eyebrow, Frame, HudLabel, LiveDot } from '@/components/ui/primitives';
import { scrollState, setUISection } from '@/lib/scrollStore';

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

export function ResearchSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [alertState, setAlertState] = useState<'ambient' | 'hazard'>('ambient');

  useGSAP(
    () => {
      if (!sectionRef.current) return;

      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top center',
        end: 'bottom center',
        onEnter: () => setUISection(3),
        onEnterBack: () => setUISection(3),
      });

      if (scrollState.reducedMotion) return;

      gsap.from('.res-reveal', {
        y: 28,
        opacity: 0,
        duration: 0.9,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 76%',
          once: true,
        },
      });
    },
    { scope: sectionRef }
  );

  // Dark editorial acoustic monitor (50-85 dB ambient street noise vs 95 dB threshold)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const N = 220;
    const data: number[] = [];
    let level = 68;
    let event = 0;
    let eventPeak = 0;
    let cooldown = 90;
    let tick = 0;

    const nextSample = () => {
      level += (Math.random() - 0.5) * 4.8 + (68 - level) * 0.05;
      level = Math.max(50, Math.min(84, level));
      let v = level + Math.sin(tick * 0.3) * 1.7;

      if (event > 0) {
        const k = Math.sin((1 - event / 44) * Math.PI);
        v = Math.max(v, level + (eventPeak - level) * k);
        event--;
      } else if (--cooldown <= 0) {
        event = 44;
        eventPeak = 100 + Math.random() * 8;
        cooldown = 150 + Math.random() * 110;
      }
      tick++;
      return Math.max(40, Math.min(118, v));
    };

    for (let i = 0; i < N; i++) data.push(nextSample());

    let w = 0;
    let h = 0;
    let raf = 0;
    let running = false;
    let lastAlert = false;

    const PAD_TOP = 18;
    const yOf = (db: number) => PAD_TOP + (h - PAD_TOP) * (1 - (db - 30) / 90);

    const draw = () => {
      if (w === 0 || h === 0) return;
      ctx.clearRect(0, 0, w, h);

      // Hairline decibel rules
      ctx.strokeStyle = 'rgba(245, 244, 240, 0.06)';
      ctx.lineWidth = 1;
      for (let d = 40; d <= 120; d += 20) {
        const y = Math.round(yOf(d)) + 0.5;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // 95 dB threshold hairline
      const thY = Math.round(yOf(95)) + 0.5;
      ctx.setLineDash([2, 4]);
      ctx.strokeStyle = 'rgba(245, 244, 240, 0.45)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, thY);
      ctx.lineTo(w, thY);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.font = '500 10px ui-monospace, monospace';
      ctx.fillStyle = 'rgba(245, 244, 240, 0.55)';
      ctx.textAlign = 'right';
      ctx.fillText('95 dB · ALERT THRESHOLD', w - 6, thY - 8);

      // Ambient waveform path
      const step = w / (N - 1);
      ctx.lineWidth = 1.35;
      ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(245, 244, 240, 0.6)';
      ctx.beginPath();
      data.forEach((d, i) => {
        const x = i * step;
        const y = yOf(d);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();

      // Highlight threshold breaches (>=95 dB) in refined teal
      ctx.strokeStyle = '#5FB3A3';
      ctx.lineWidth = 1.9;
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
        setAlertState(isAlert ? 'hazard' : 'ambient');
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

    if (scrollState.reducedMotion) {
      return () => window.removeEventListener('resize', resize);
    }

    let acc = 0;
    let prevTs = 0;
    const loop = (ts: number) => {
      if (!running) return;
      acc += Math.min(80, ts - (prevTs || ts));
      prevTs = ts;
      while (acc >= 34) {
        data.shift();
        data.push(nextSample());
        acc -= 34;
      }
      draw();
      raf = requestAnimationFrame(loop);
    };

    const obs = new IntersectionObserver(
      ([entry]) => {
        running = entry.isIntersecting;
        if (running) {
          prevTs = 0;
          raf = requestAnimationFrame(loop);
        } else {
          cancelAnimationFrame(raf);
        }
      },
      { threshold: 0.1 }
    );
    obs.observe(canvas);

    return () => {
      obs.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="research"
      aria-labelledby="research-heading"
      className="relative z-10 border-t border-ink/[0.08] bg-transparent py-24 md:py-36"
    >
      <Frame>
        <div className="res-reveal grid grid-cols-1 gap-8 border border-ink/[0.10] bg-canvas/84 p-6 backdrop-blur-md md:p-9 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <Eyebrow index="04" label="Research & feasibility" className="mb-6" />
            <h2 id="research-heading" className={displayL}>
              Tested where it&apos;s hardest.
              <span className="block text-ink/35">The streets of Dhaka.</span>
            </h2>
          </div>
          <p className={`lg:col-span-4 ${bodyL}`}>
            A threshold only works if it ignores the city and catches the danger. So we tested it on
            the street, where it has to work.
          </p>
        </div>

        {/* Acoustic Threshold Monitor */}
        <figure className="res-reveal mt-8 border border-ink/[0.10] bg-canvas/84 p-5 backdrop-blur-md md:p-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-ink/[0.08] pb-4">
            <HudLabel>Acoustic monitor · illustrative</HudLabel>
            <span className="flex items-center gap-2.5 font-mono text-[10.5px] uppercase tracking-hud text-ink/70">
              <LiveDot active={alertState === 'hazard'} />
              <span className="tabular-nums">
                {alertState === 'hazard' ? 'Hazard · alert fired' : 'Street noise · ignored'}
              </span>
            </span>
          </div>

          <div className="relative h-[220px] pl-9 md:h-[290px]">
            <div
              className="pointer-events-none absolute bottom-0 left-0 top-0 flex w-8 flex-col justify-between py-1 text-right font-mono text-[10px] text-ink/35 tabular-nums"
              aria-hidden="true"
            >
              <span>120</span>
              <span>95</span>
              <span>80</span>
              <span>60</span>
              <span>30 dB</span>
            </div>
            <canvas
              ref={canvasRef}
              className="h-full w-full"
              role="img"
              aria-label="Illustrative chart: everyday street noise stays below the 95 dB threshold and is ignored; loud hazards such as horns cross it and trigger an alert."
            />
          </div>
        </figure>

        {/* 3 validated empirical findings */}
        <dl className="res-reveal mt-6 grid grid-cols-1 divide-y divide-ink/[0.08] border border-ink/[0.10] bg-canvas/84 backdrop-blur-md md:grid-cols-3 md:divide-x md:divide-y-0">
          {FINDINGS.map((f) => (
            <div key={f.label} className="p-7 md:p-9">
              <dt>
                <HudLabel>{f.label}</HudLabel>
              </dt>
              <dd className="mt-5">
                <span className="font-display text-[clamp(2.6rem,4.6vw,4.2rem)] font-medium leading-none tracking-tightest text-ink tabular-nums">
                  {f.value}
                </span>
                {f.unit ? (
                  <span className="ml-2 font-display text-[20px] font-medium tracking-[-0.02em] text-ink/40">
                    {f.unit}
                  </span>
                ) : null}
                <p className="mt-4 max-w-[32ch] text-[14.5px] leading-relaxed text-ink/55">
                  {f.body}
                </p>
              </dd>
            </div>
          ))}
        </dl>
      </Frame>
    </section>
  );
}
