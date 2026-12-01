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

type ScenarioId = 'ambient' | 'horn' | 'siren' | 'motorbike';

interface ScenarioSpec {
  id: ScenarioId;
  label: string;
  targetPeak: number;
  fftProfile: number[]; // 12 bands normalized 0..1 across 125 Hz - 8 kHz
  note: string;
}

const SCENARIOS: ScenarioSpec[] = [
  {
    id: 'ambient',
    label: 'Ambient Dhaka (~74 dB)',
    targetPeak: 78,
    fftProfile: [0.46, 0.52, 0.48, 0.38, 0.32, 0.28, 0.24, 0.2, 0.16, 0.14, 0.11, 0.08],
    note: 'Ordinary roadside speech and distant tires stay below threshold.',
  },
  {
    id: 'horn',
    label: 'Bus Air Horn (104 dB)',
    targetPeak: 104,
    fftProfile: [0.55, 0.72, 0.94, 0.98, 0.91, 0.84, 0.78, 0.66, 0.52, 0.4, 0.28, 0.18],
    note: 'High-SPL broadband blast crosses threshold within milliseconds.',
  },
  {
    id: 'siren',
    label: 'Ambulance Siren (101 dB)',
    targetPeak: 101,
    fftProfile: [0.35, 0.48, 0.7, 0.95, 0.88, 0.96, 0.82, 0.68, 0.45, 0.32, 0.2, 0.14],
    note: 'Sweeping mid-high narrowband peaks trigger immediate alert.',
  },
  {
    id: 'motorbike',
    label: 'Motorbike Surge (97 dB)',
    targetPeak: 97,
    fftProfile: [0.92, 0.95, 0.86, 0.68, 0.54, 0.44, 0.36, 0.28, 0.22, 0.18, 0.14, 0.1],
    note: 'Dense low-mid exhaust harmonics approach from behind.',
  },
];

const FFT_LABELS = ['125', '250', '500', '1k', '1.6k', '2.5k', '4k', '8k'];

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
  const waveCanvasRef = useRef<HTMLCanvasElement>(null);
  const fftCanvasRef = useRef<HTMLCanvasElement>(null);

  const thresholdRef = useRef(95);
  const scenarioRef = useRef<ScenarioId>('ambient');
  const injectEventRef = useRef<((peak: number) => void) | null>(null);

  const [scenario, setScenario] = useState<ScenarioId>('ambient');
  const [thresholdDb, setThresholdDb] = useState(95);
  const [alertState, setAlertState] = useState<'ambient' | 'hazard'>('ambient');
  const [liveReadout, setLiveReadout] = useState({ current: 74, peak: 79, triggers: 0 });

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

  useEffect(() => {
    thresholdRef.current = thresholdDb;
  }, [thresholdDb]);

  useEffect(() => {
    scenarioRef.current = scenario;
    const spec = SCENARIOS.find((s) => s.id === scenario);
    if (spec && spec.id !== 'ambient') {
      injectEventRef.current?.(spec.targetPeak);
    }
  }, [scenario]);

  useEffect(() => {
    const waveCanvas = waveCanvasRef.current;
    const fftCanvas = fftCanvasRef.current;
    if (!waveCanvas || !fftCanvas) return;

    const wCtx = waveCanvas.getContext('2d');
    const fCtx = fftCanvas.getContext('2d');
    if (!wCtx || !fCtx) return;

    const N = 140;
    const data: number[] = [];
    const fftValues = new Array(12).fill(0.25);

    let tick = 0;
    let event = 0;
    let eventPeak = 102;
    let cooldown = 110;
    let peakHold = 78;
    let triggerCount = 0;
    let wasAlert = false;
    let lastHudSync = 0;

    const nextSample = () => {
      const base =
        71 +
        Math.sin(tick * 0.06) * 5.2 +
        Math.sin(tick * 0.17) * 3.1 +
        (Math.random() - 0.5) * 4.5;

      let v = base;
      if (event > 0) {
        const phase = 1 - event / 44;
        const env = Math.sin(phase * Math.PI);
        v = base + (eventPeak - base) * Math.pow(env, 0.72) + (Math.random() - 0.5) * 2.2;
        event--;
      } else if (--cooldown <= 0) {
        const currentScenario =
          SCENARIOS.find((s) => s.id === scenarioRef.current) ?? SCENARIOS[0];
        event = 44;
        eventPeak =
          currentScenario.id === 'ambient'
            ? 99 + Math.random() * 5
            : currentScenario.targetPeak + (Math.random() - 0.5) * 3;
        cooldown = currentScenario.id === 'ambient' ? 165 : 95;
      }
      tick++;
      return Math.max(40, Math.min(118, v));
    };

    for (let i = 0; i < N; i++) data.push(nextSample());

    let wWidth = 0;
    let wHeight = 0;
    let fWidth = 0;
    let fHeight = 0;
    let raf = 0;
    let running = false;
    let inView = false;
    let paused = scrollState.reducedMotion;

    const PAD_TOP = 18;
    const yOf = (db: number) => PAD_TOP + (wHeight - PAD_TOP) * (1 - (db - 30) / 90);

    const drawAll = () => {
      const thresh = thresholdRef.current;

      // 1. Time-Domain Waveform Canvas
      if (wWidth > 0 && wHeight > 0) {
        wCtx.clearRect(0, 0, wWidth, wHeight);

        wCtx.strokeStyle = 'rgba(245, 244, 240, 0.06)';
        wCtx.lineWidth = 1;
        for (let d = 40; d <= 120; d += 20) {
          const y = Math.round(yOf(d)) + 0.5;
          wCtx.beginPath();
          wCtx.moveTo(0, y);
          wCtx.lineTo(wWidth, y);
          wCtx.stroke();
        }

        const thY = Math.round(yOf(thresh)) + 0.5;
        wCtx.setLineDash([2, 4]);
        wCtx.strokeStyle = 'rgba(245, 244, 240, 0.55)';
        wCtx.lineWidth = 1;
        wCtx.beginPath();
        wCtx.moveTo(0, thY);
        wCtx.lineTo(wWidth, thY);
        wCtx.stroke();
        wCtx.setLineDash([]);

        wCtx.font = '500 10px ui-monospace, monospace';
        wCtx.fillStyle = 'rgba(245, 244, 240, 0.72)';
        wCtx.textAlign = 'right';
        wCtx.fillText(
          `${thresh} dB · ${thresh === 95 ? 'DHAKA THRESHOLD' : 'CUSTOM THRESHOLD'}`,
          wWidth - 6,
          Math.max(12, thY - 8)
        );

        const step = wWidth / (N - 1);
        wCtx.lineWidth = 1.4;
        wCtx.lineJoin = 'round';
        wCtx.strokeStyle = 'rgba(245, 244, 240, 0.65)';
        wCtx.beginPath();
        data.forEach((d, i) => {
          const x = i * step;
          const y = yOf(d);
          if (i === 0) wCtx.moveTo(x, y);
          else wCtx.lineTo(x, y);
        });
        wCtx.stroke();

        wCtx.strokeStyle = '#2FB380';
        wCtx.lineWidth = 2.1;
        for (let i = 1; i < N; i++) {
          if (data[i] >= thresh || data[i - 1] >= thresh) {
            wCtx.beginPath();
            wCtx.moveTo((i - 1) * step, yOf(data[i - 1]));
            wCtx.lineTo(i * step, yOf(data[i]));
            wCtx.stroke();
          }
        }

        const last = data[N - 1];
        const isAlert = last >= thresh;
        wCtx.fillStyle = isAlert ? '#2FB380' : '#FFFFFF';
        wCtx.beginPath();
        wCtx.arc(wWidth - 2, yOf(last), 2.8, 0, Math.PI * 2);
        wCtx.fill();

        if (last > peakHold) peakHold = last;
        else peakHold = Math.max(last, peakHold - 0.04);

        if (isAlert && !wasAlert) {
          triggerCount++;
        }
        if (isAlert !== wasAlert) {
          wasAlert = isAlert;
          setAlertState(isAlert ? 'hazard' : 'ambient');
        }

        const now = performance.now();
        if (now - lastHudSync > 120) {
          lastHudSync = now;
          setLiveReadout({
            current: Math.round(last),
            peak: Math.round(peakHold),
            triggers: triggerCount,
          });
        }
      }

      // 2. 12-Band Real-Time FFT Spectrum Analyzer Canvas
      if (fWidth > 0 && fHeight > 0) {
        fCtx.clearRect(0, 0, fWidth, fHeight);
        const lastDb = data[N - 1];
        const activeSpec =
          SCENARIOS.find((s) => s.id === scenarioRef.current) ?? SCENARIOS[0];
        const energyScale = Math.max(0.25, (lastDb - 45) / 68);
        const isHazard = lastDb >= thresh;

        const barCount = fftValues.length;
        const gap = 6;
        const barW = Math.max(6, (fWidth - gap * (barCount - 1)) / barCount);

        for (let i = 0; i < barCount; i++) {
          const target = Math.min(
            0.98,
            Math.max(
              0.08,
              activeSpec.fftProfile[i] * energyScale +
                Math.sin(tick * 0.25 + i * 0.9) * 0.08
            )
          );
          fftValues[i] += (target - fftValues[i]) * 0.35;

          const barH = fftValues[i] * (fHeight - 20);
          const x = i * (barW + gap);
          const y = fHeight - barH - 4;

          const highlight = isHazard && fftValues[i] > 0.48;
          fCtx.fillStyle = highlight ? '#2FB380' : 'rgba(245, 244, 240, 0.5)';
          fCtx.fillRect(x, y, barW, barH);
        }
      }
    };

    injectEventRef.current = (peak: number) => {
      eventPeak = peak;
      event = 44;
      cooldown = 120;
      if (paused) {
        for (let i = N - 30; i < N; i++) {
          const phase = (i - (N - 30)) / 30;
          data[i] = Math.max(data[i], 70 + Math.sin(phase * Math.PI) * (peak - 70));
        }
        drawAll();
      }
    };

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);

      const wRect = waveCanvas.getBoundingClientRect();
      wWidth = wRect.width;
      wHeight = wRect.height;
      waveCanvas.width = wWidth * dpr;
      waveCanvas.height = wHeight * dpr;
      wCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const fRect = fftCanvas.getBoundingClientRect();
      fWidth = fRect.width;
      fHeight = fRect.height;
      fftCanvas.width = fWidth * dpr;
      fftCanvas.height = fHeight * dpr;
      fCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

      drawAll();
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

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
      drawAll();
      raf = requestAnimationFrame(loop);
    };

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

    const obs = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        syncLoop();
      },
      { threshold: 0.1 }
    );
    obs.observe(waveCanvas);

    const unsubUI = subscribeUI((ui) => {
      paused = ui.motionPaused;
      syncLoop();
    });

    return () => {
      injectEventRef.current = null;
      unsubUI();
      obs.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const currentSpec = SCENARIOS.find((s) => s.id === scenario) ?? SCENARIOS[0];
  const calibrationNote =
    thresholdDb < 90
      ? 'Too sensitive for Dhaka sidewalks — speech and rickshaw bells cause false buzzes.'
      : thresholdDb <= 97
        ? 'Sweet spot calibrated in Dhaka — filters chatter while catching horns and sirens.'
        : 'Conservative threshold — ignores closer ambient bursts, catching only intense blasts.';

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

        {/* Interactive Dhaka Acoustic, FFT & Calibration Lab */}
        <figure className="res-reveal mt-12 border border-ink/10 bg-raised p-5 md:p-8">
          {/* Scenario Presets + Status Indicator */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-ink/10 pb-5">
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Dhaka urban acoustic presets">
              <HudLabel className="mr-1">Urban scenario</HudLabel>
              {SCENARIOS.map((s) => {
                const selected = scenario === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      setScenario(s.id);
                      if (s.id !== 'ambient') {
                        injectEventRef.current?.(s.targetPeak);
                      }
                    }}
                    aria-pressed={selected}
                    className={`select-none rounded-full border px-3 py-1 text-[11.5px] font-medium transition-colors ${
                      selected
                        ? 'border-pure bg-pure text-[#0B0C0E]'
                        : 'border-ink/20 text-ink/80 hover:border-ink/45 hover:text-pure'
                    }`}
                  >
                    {s.label}
                  </button>
                );
              })}
            </div>

            <div
              className="flex items-center gap-2.5 font-mono text-[11px] text-ink/85"
              aria-live="polite"
            >
              <LiveDot active={alertState === 'hazard'} />
              <span className="tabular-nums">
                {alertState === 'hazard'
                  ? `${thresholdDb} dB crossed · alert triggered`
                  : 'Ambient traffic · filtered out'}
              </span>
            </div>
          </div>

          {/* Threshold Calibration Bar & Telemetry Readouts */}
          <div className="mt-5 grid grid-cols-1 gap-6 border-b border-ink/10 pb-5 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label htmlFor="threshold-calibration" className="font-mono text-[11.5px] text-pure">
                  Alert threshold calibration: <span className="text-accent tabular-nums">{thresholdDb} dB</span>
                </label>
                {thresholdDb !== 95 && (
                  <button
                    type="button"
                    onClick={() => setThresholdDb(95)}
                    className="font-mono text-[11px] text-accent underline underline-offset-4 hover:text-pure"
                  >
                    Reset 95 dB
                  </button>
                )}
              </div>
              <input
                id="threshold-calibration"
                type="range"
                min={80}
                max={105}
                value={thresholdDb}
                onChange={(e) => setThresholdDb(Number(e.target.value))}
                className="mt-2 h-1.5 w-full cursor-pointer accent-[#2FB380]"
              />
              <p className="mt-2 text-[12.5px] text-ink/65">{calibrationNote}</p>
            </div>

            <dl className="grid grid-cols-3 gap-4 border border-ink/10 bg-canvas p-4 lg:col-span-5">
              <div>
                <dt>
                  <HudLabel>Live SPL</HudLabel>
                </dt>
                <dd className="mt-1 font-display text-[20px] font-medium text-pure tabular-nums">
                  {liveReadout.current} dB
                </dd>
              </div>
              <div>
                <dt>
                  <HudLabel>Peak hold</HudLabel>
                </dt>
                <dd className="mt-1 font-display text-[20px] font-medium text-accent tabular-nums">
                  {liveReadout.peak} dB
                </dd>
              </div>
              <div>
                <dt>
                  <HudLabel>Triggers</HudLabel>
                </dt>
                <dd className="mt-1 font-display text-[20px] font-medium text-pure tabular-nums">
                  {liveReadout.triggers}
                </dd>
              </div>
            </dl>
          </div>

          {/* Dual Canvas View: Time-Domain Waveform + 12-Band FFT Spectrum */}
          <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="relative h-[220px] pl-9 md:h-[270px] lg:col-span-8">
              <div
                className="pointer-events-none absolute bottom-0 left-0 top-0 flex w-8 flex-col justify-between py-1 text-right font-mono text-[10px] text-ink/65 tabular-nums"
                aria-hidden="true"
              >
                <span>120</span>
                <span>95</span>
                <span>80</span>
                <span>60</span>
                <span>30 dB</span>
              </div>
              <canvas
                ref={waveCanvasRef}
                className="h-full w-full"
                role="img"
                aria-label={`Illustrative acoustic waveform monitor with calibration line at ${thresholdDb} dB highlighting spikes in green.`}
              />
            </div>

            <div className="flex flex-col justify-between border border-ink/10 bg-canvas p-4 lg:col-span-4">
              <div className="flex items-center justify-between gap-2">
                <HudLabel>12-band FFT spectrum</HudLabel>
                <span className="font-mono text-[10px] text-accent">125 Hz – 8 kHz</span>
              </div>
              <div className="relative my-3 h-[165px] w-full md:h-[205px]">
                <canvas
                  ref={fftCanvasRef}
                  className="h-full w-full"
                  role="img"
                  aria-label="Illustrative 12-band frequency spectrum analyzer showing relative energy across 125 Hz to 8 kHz."
                />
              </div>
              <div className="flex justify-between font-mono text-[10px] text-ink/65 tabular-nums" aria-hidden="true">
                {FFT_LABELS.map((lbl) => (
                  <span key={lbl}>{lbl}</span>
                ))}
              </div>
            </div>
          </div>

          <figcaption className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-ink/10 pt-3.5 text-[12px] text-ink/65">
            <span>Illustrative model: {currentSpec.note}</span>
            <span className="font-mono text-[11px]">INMP441 MEMS · 95 dB Dhaka calibration</span>
          </figcaption>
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
                  <span className="ml-2 font-display text-[20px] font-medium tracking-[-0.02em] text-ink/65">
                    {f.unit}
                  </span>
                ) : null}
                <p className="mt-4 max-w-[34ch] text-[14.5px] leading-relaxed text-ink/75">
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
