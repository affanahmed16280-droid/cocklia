'use client';

import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { scrollState, setUISection } from '@/lib/scrollStore';

gsap.registerPlugin(ScrollTrigger, useGSAP);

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

  // Restrained editorial acoustic threshold monitor (Dhaka 50-85 dB ambient vs 95 dB threshold)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const N = 200;
    const data: number[] = [];
    let level = 68;
    let event = 0;
    let eventPeak = 0;
    let cooldown = 90;
    let tick = 0;

    const nextSample = () => {
      level += (Math.random() - 0.5) * 5.2 + (68 - level) * 0.05;
      level = Math.max(50, Math.min(85, level));
      let v = level + Math.sin(tick * 0.3) * 1.8;

      if (event > 0) {
        const k = Math.sin((1 - event / 42) * Math.PI);
        v = Math.max(v, level + (eventPeak - level) * k);
        event--;
      } else if (--cooldown <= 0) {
        event = 42;
        eventPeak = 98 + Math.random() * 10;
        cooldown = 140 + Math.random() * 110;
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

    const yOf = (db: number) => h - (db / 120) * h;

    const draw = () => {
      if (w === 0 || h === 0) return;
      ctx.clearRect(0, 0, w, h);

      // Subtle 1px horizontal decibel rules
      ctx.strokeStyle = 'rgba(15, 23, 20, 0.08)';
      ctx.lineWidth = 1;
      for (let d = 0; d <= 120; d += 20) {
        const y = Math.round(yOf(d)) + 0.5;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // 50-85 dB ambient urban band
      ctx.fillStyle = 'rgba(19, 138, 114, 0.12)';
      ctx.fillRect(0, yOf(85), w, yOf(50) - yOf(85));

      // 95 dB adaptive threshold hairline
      const thY = Math.round(yOf(95)) + 0.5;
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = 'rgba(15, 23, 20, 0.72)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, thY);
      ctx.lineTo(w, thY);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.font = '500 10px monospace';
      ctx.fillStyle = '#4A5A54';
      ctx.textAlign = 'right';
      ctx.fillText('95 dB ADAPTIVE THRESHOLD', w - 10, thY - 8);
      ctx.fillStyle = '#138A72';
      ctx.fillText('AMBIENT STREET NOISE (50–85 dB) · FILTERED', w - 10, yOf(50) - 8);

      // Waveform path
      const step = w / (N - 1);
      ctx.lineWidth = 1.8;
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#138A72';
      ctx.beginPath();
      data.forEach((d, i) => {
        const x = i * step;
        const y = yOf(d);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();

      // Highlight threshold breaches (>95 dB) cleanly in #C93B37
      ctx.strokeStyle = '#C93B37';
      ctx.lineWidth = 2.4;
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
      ctx.fillStyle = isAlert ? '#C93B37' : '#0F1714';
      ctx.beginPath();
      ctx.arc(w - 2, yOf(last), 3.2, 0, Math.PI * 2);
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
      className="relative z-10 border-t border-[#0F1714]/[0.10] bg-transparent py-24 md:py-36"
    >
      <div className="mx-auto max-w-[1380px] px-5 md:px-10">
        <div className="res-reveal flex flex-col justify-between gap-6 border border-[#0F1714]/[0.10] bg-white/95 p-6 shadow-sm backdrop-blur-md md:flex-row md:items-end md:p-8">
          <div className="max-w-[740px]">
            <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.2em] text-[#138A72]">
              03 / Research &amp; Feasibility
            </p>
            <h2
              id="research-heading"
              className="font-display text-[clamp(2rem,4.5vw,3.9rem)] font-semibold leading-[1.03] tracking-[-0.04em] text-[#0F1714]"
            >
              Field-tested in Dhaka.
              <span className="block text-[#4A5A54]">
                One of the noisiest cities on earth.
              </span>
            </h2>
          </div>
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#5E7069] tabular-nums md:pr-16">
            23.8103° N · 90.4125° E
          </p>
        </div>

        {/* Acoustic Threshold Monitor */}
        <div className="res-reveal mt-8 border border-[#0F1714]/[0.10] bg-[#F5F7F6]/95 p-5 shadow-sm backdrop-blur-md md:p-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#0F1714]/[0.10] pb-4">
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#4A5A54]">
              Acoustic Signal Filtering · Illustrative Field Model
            </span>
            <span
              className={`border px-3 py-1 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors ${
                alertState === 'hazard'
                  ? 'border-[#C93B37] bg-[#C93B37]/10 text-[#C93B37]'
                  : 'border-[#0F1714]/[0.14] bg-white text-[#4A5A54]'
              }`}
            >
              {alertState === 'hazard'
                ? 'Vehicular Hazard > 95 dB · Alert Fired'
                : 'Routine Urban Noise · Ignored'}
            </span>
          </div>

          <div className="relative h-[230px] pl-10 md:h-[290px]">
            <div
              className="pointer-events-none absolute bottom-0 left-0 top-0 flex w-9 flex-col justify-between py-0.5 text-right font-mono text-[10px] text-[#5E7069] tabular-nums"
              aria-hidden="true"
            >
              <span>120</span>
              <span>95</span>
              <span>85</span>
              <span>50</span>
              <span>0 dB</span>
            </div>
            <canvas
              ref={canvasRef}
              className="h-full w-full"
              role="img"
              aria-label="Chart illustrating routine Dhaka ambient street noise between 50 and 85 dB being ignored, while high-risk vehicular horns crossing the 95 dB threshold trigger an alert."
            />
          </div>
        </div>

        {/* 3 validated empirical findings */}
        <div
          className="res-reveal mt-6 grid grid-cols-1 divide-y divide-[#0F1714]/[0.10] border border-[#0F1714]/[0.10] bg-white/90 shadow-sm backdrop-blur-md md:grid-cols-3 md:divide-x md:divide-y-0"
          role="list"
        >
          <div className="p-7" role="listitem">
            <p className="font-display text-3xl font-semibold tracking-tight text-[#0F1714] tabular-nums md:text-4xl">
              50–85 <span className="text-lg font-medium text-[#4A5A54]">dB</span>
            </p>
            <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.14em] text-[#0F1714]">
              Ambient Street Noise
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-[#4A5A54]">
              Continuous urban baseline measured across active Dhaka intersections.
            </p>
          </div>

          <div className="p-7" role="listitem">
            <p className="font-display text-3xl font-semibold tracking-tight text-[#138A72] tabular-nums md:text-4xl">
              95 <span className="text-lg font-medium text-[#138A72]">dB</span>
            </p>
            <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.14em] text-[#0F1714]">
              Adaptive Threshold
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-[#4A5A54]">
              Calibrated to filter routine crowd noise and trigger exclusively on high-risk
              vehicular hazards.
            </p>
          </div>

          <div className="p-7" role="listitem">
            <p className="font-display text-3xl font-semibold tracking-tight text-[#0F1714] tabular-nums md:text-4xl">
              0
            </p>
            <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.14em] text-[#0F1714]">
              False Positives
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-[#4A5A54]">
              recorded from normal urban babble and background street conversation in field testing.
            </p>
          </div>
        </div>

        {/* Peer-reviewed paper strip */}
        <div className="res-reveal mt-6 flex flex-col justify-between gap-3 border border-[#0F1714]/[0.10] bg-[#F5F7F6]/95 px-7 py-5 shadow-sm backdrop-blur-md sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <span className="h-2 w-2 bg-[#138A72]" />
            <p className="text-sm text-[#4A5A54] md:text-[15px]">
              <strong className="font-medium text-[#0F1714]">Peer-Reviewed Research Paper:</strong>{' '}
              Full Dhaka acoustic field experiments and threshold validation documented in published
              scientific literature.
            </p>
          </div>
          <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#5E7069]">
            Dhaka Field Validation
          </span>
        </div>
      </div>
    </section>
  );
}
