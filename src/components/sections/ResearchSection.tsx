'use client';

import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import {
  bodyL,
  displayL,
  Frame,
  HudLabel,
  LiveDot,
  SectionLabel,
} from '@/components/ui/primitives';
import { scrollState, setUISection, subscribeUI } from '@/lib/scrollStore';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const FINDINGS = [
  {
    value: '95',
    unit: 'dB',
    label: 'Alert threshold',
    body: 'Calibrated so ordinary Dhaka street noise stays quiet, while urgent vehicle horns and sirens cross the trigger.',
  },
  {
    value: '< 1',
    unit: 's',
    label: 'Sound to wrist',
    body: 'End-to-end latency from acoustic detection on the cap to directional vibration on the wristband.',
  },
  {
    value: 'Dhaka',
    unit: '',
    label: 'Field-tested',
    body: 'Engineered and validated directly in dense Dhaka traffic rather than only in quiet lab rooms.',
  },
];

export function ResearchSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const triggerHornRef = useRef<(() => void) | null>(null);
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
        y: 26,
        opacity: 0,
        duration: 0.85,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 78%',
          once: true,
        },
      });
    },
    { scope: sectionRef }
  );

  // Dark matte acoustic threshold monitor (55-84 dB ambient street noise vs 95 dB threshold)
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
    let cooldown = 95;
    let tick = 0;

    const nextSample = () => {
      level += (Math.random() - 0.5) * 4.6 + (68 - level) * 0.05;
      level = Math.max(52, Math.min(84, level));
      let v = level + Math.sin(tick * 0.3) * 1.7;

      if (event > 0) {
        const k = Math.sin((1 - event / 42) * Math.PI);
        v = Math.max(v, level + (eventPeak - level) * k);
        event--;
      } else if (--cooldown <= 0) {
        event = 42;
        eventPeak = 100 + Math.random() * 8;
        cooldown = 160 + Math.random() * 110;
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

      ctx.strokeStyle = 'rgba(245, 244, 240, 0.06)';
      ctx.lineWidth = 1;
      for (let d = 40; d <= 120; d += 20) {
        const y = Math.round(yOf(d)) + 0.5;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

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
      ctx.fillStyle = 'rgba(245, 244, 240, 0.6)';
      ctx.textAlign = 'right';
      ctx.fillText('95 dB · ALERT THRESHOLD', w - 6, thY - 8);

      const step = w / (N - 1);
      ctx.lineWidth = 1.35;
      ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(245, 244, 240, 0.62)';
      ctx.beginPath();
      data.forEach((d, i) => {
        const x = i * step;
        const y = yOf(d);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();

      // Highlight threshold breaches (>= 95 dB) in logo emerald
      ctx.strokeStyle = '#2FB380';
      ctx.lineWidth = 2;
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
      ctx.fillStyle = isAlert ? '#2FB380' : '#FFFFFF';
      ctx.beginPath();
      ctx.arc(w - 2, yOf(last), 2.5, 0, Math.PI * 2);
      ctx.fill();

      if (isAlert !== lastAlert) {
        lastAlert = isAlert;
        setAlertState(isAlert ? 'hazard' : 'ambient');
      }
    };

    triggerHornRef.current = () => {
      if (scrollState.reducedMotion) {
        for (let i = N - 28; i < N; i++) {
          const phase = (i - (N - 28)) / 28;
          data[i] = Math.max(data[i], 68 + Math.sin(phase * Math.PI) * 35);
        }
        draw();
        return;
      }
      event = 42;
      eventPeak = 102 + Math.random() * 6;
      cooldown = 180;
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

    let acc = 0;
    let prevTs = 0;
    let inView = false;
    let paused = scrollState.reducedMotion;

    const syncLoop = () => {
      const shouldRun = inView && !paused;
      if (shouldRun && !running) {
        running = true;
        prevTs = 0;
        raf = requestAnimationFrame(loop);
      } else if (!shouldRun && running) {
        running = false;
        cancelAnimationFrame(raf);
      }
    };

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
        inView = entry.isIntersecting;
        syncLoop();
      },
      { threshold: 0.1 }
    );
    obs.observe(canvas);

    const unsubUI = subscribeUI((ui) => {
      paused = ui.motionPaused;
      syncLoop();
    });

    return () => {
      triggerHornRef.current = null;
      unsubUI();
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
      className="relative z-10 border-t border-ink/10 bg-canvas py-24 md:py-36"
    >
      <Frame>
        <header className="res-reveal grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <SectionLabel className="mb-5">Research &amp; feasibility</SectionLabel>
            <h2 id="research-heading" className={displayL}>
              Tested on the streets of Dhaka.
            </h2>
          </div>
          <p className={`lg:col-span-5 ${bodyL}`}>
            A haptic alert only helps if it ignores ordinary background traffic and responds only to
            genuine danger. Field testing in Dhaka allowed us to calibrate the threshold to 95 dB.
          </p>
        </header>

        {/* Acoustic Threshold Monitor */}
        <figure className="res-reveal mt-12 border border-ink/10 bg-raised p-5 md:p-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-ink/10 pb-4">
            <div className="flex items-center gap-3">
              <HudLabel>Acoustic monitor (illustrative)</HudLabel>
              <button
                type="button"
                onClick={() => triggerHornRef.current?.()}
                className="rounded-full border border-ink/15 px-3 py-1 text-[11.5px] font-medium text-ink/80 transition-colors hover:border-ink/40 hover:text-pure"
              >
                Simulate 102 dB horn
              </button>
            </div>

            <span className="flex items-center gap-2.5 font-mono text-[11px] text-ink/80">
              <LiveDot active={alertState === 'hazard'} />
              <span className="tabular-nums">
                {alertState === 'hazard'
                  ? '95 dB crossed · alert triggered'
                  : 'Ambient traffic · filtered out'}
              </span>
            </span>
          </div>

          <div className="relative h-[220px] pl-9 md:h-[290px]">
            <div
              className="pointer-events-none absolute bottom-0 left-0 top-0 flex w-8 flex-col justify-between py-1 text-right font-mono text-[10px] text-ink/40 tabular-nums"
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
              aria-label="Illustrative acoustic monitor showing ordinary street noise staying below the 95 dB threshold while loud horns cross 95 dB and trigger an alert."
            />
          </div>
        </figure>

        {/* 3 Grounded Empirical Findings */}
        <dl className="res-reveal mt-8 grid grid-cols-1 gap-px border border-ink/10 bg-ink/10 md:grid-cols-3">
          {FINDINGS.map((f) => (
            <div key={f.label} className="bg-raised p-7 md:p-9">
              <dt>
                <HudLabel>{f.label}</HudLabel>
              </dt>
              <dd className="mt-5">
                <span className="font-display text-[clamp(2.5rem,4.4vw,4rem)] font-medium leading-none tracking-tightest text-pure tabular-nums">
                  {f.value}
                </span>
                {f.unit ? (
                  <span className="ml-2 font-display text-[20px] font-medium tracking-[-0.02em] text-ink/50">
                    {f.unit}
                  </span>
                ) : null}
                <p className="mt-4 max-w-[34ch] text-[14.5px] leading-relaxed text-ink/65">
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
