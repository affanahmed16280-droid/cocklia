'use client';

import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { HudLabel } from '@/components/ui/primitives';
import {
  AlertDirection,
  azimuthToDirection,
  scrollState,
  setAlertAzimuth,
  setAlertDirection,
  subscribeUI,
} from '@/lib/scrollStore';

const PRESETS: { id: AlertDirection; label: string; deg: number }[] = [
  { id: 'front', label: 'Front 0°', deg: 0 },
  { id: 'right', label: 'Right 90°', deg: 90 },
  { id: 'back', label: 'Behind 180°', deg: 180 },
  { id: 'left', label: 'Left 270°', deg: 270 },
];

const CAPSULES = [
  { id: 'M1', name: 'Front', angle: 0, sx: 110, sy: 34 },
  { id: 'M2', name: 'Right', angle: 90, sx: 186, sy: 110 },
  { id: 'M3', name: 'Rear', angle: 180, sx: 110, sy: 186 },
  { id: 'M4', name: 'Left', angle: 270, sx: 34, sy: 110 },
];

const RADIUS_METERS = 0.09; // ~18 cm cap crown array diameter
const SPEED_OF_SOUND = 343; // m/s

function polarToSvg(deg: number, r: number) {
  const rad = ((deg - 90) * Math.PI) / 180;
  return {
    x: 110 + Math.cos(rad) * r,
    y: 110 + Math.sin(rad) * r,
  };
}

function buildWedgePath(centerDeg: number, halfSpan = 26, r = 76) {
  const start = polarToSvg(centerDeg - halfSpan, r);
  const end = polarToSvg(centerDeg + halfSpan, r);
  return `M 110 110 L ${start.x.toFixed(1)} ${start.y.toFixed(1)} A ${r} ${r} 0 0 1 ${end.x.toFixed(1)} ${end.y.toFixed(1)} Z`;
}

export function InteractiveTdoaRadar({
  activeStatus,
}: {
  activeStatus: string;
}) {
  const svgRef = useRef<SVGSVGElement>(null);
  const presetGroupRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const draggingRef = useRef(false);

  const [azimuth, setAzimuth] = useState(90);
  const [direction, setDirection] = useState<AlertDirection>('right');
  const [pulsing, setPulsing] = useState(false);

  useEffect(() => {
    return subscribeUI((ui) => {
      setAzimuth(ui.azimuth);
      setDirection(ui.alertDirection);
    });
  }, []);

  // GSAP-animated sliding active backdrop across presets without DOM reparenting
  useEffect(() => {
    const alignIndicator = () => {
      const group = presetGroupRef.current;
      const ind = indicatorRef.current;
      if (!group || !ind) return;
      const btn = group.querySelector<HTMLElement>(`[data-dir="${direction}"]`);
      if (!btn) return;
      const targetX = btn.offsetLeft;
      const targetW = btn.offsetWidth;
      if (scrollState.reducedMotion) {
        gsap.set(ind, { x: targetX, width: targetW });
      } else {
        gsap.to(ind, { x: targetX, width: targetW, duration: 0.32, ease: 'power3.out' });
      }
    };
    alignIndicator();
    window.addEventListener('resize', alignIndicator, { passive: true });
    return () => window.removeEventListener('resize', alignIndicator);
  }, [direction]);

  const updateAngleFromPointer = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = clientX - cx;
    const dy = clientY - cy;
    const deg = ((Math.atan2(dx, -dy) * 180) / Math.PI + 360) % 360;
    setAlertAzimuth(deg);
  };

  const triggerHapticPulse = () => {
    setPulsing(true);
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate([85, 45, 85]);
    }
    window.setTimeout(() => setPulsing(false), 900);
  };

  const rawArrivals = CAPSULES.map((cap) => {
    const diffRad = ((azimuth - cap.angle) * Math.PI) / 180;
    const dist = RADIUS_METERS * (1 - Math.cos(diffRad));
    return Math.round((dist / SPEED_OF_SOUND) * 1e6);
  });
  const minArrival = Math.min(...rawArrivals);
  const arrivalsUs = rawArrivals.map((us) => us - minArrival);

  const sourcePt = polarToSvg(azimuth, 74);
  const quadrantLabel =
    azimuthToDirection(azimuth) === 'back'
      ? 'Behind'
      : azimuthToDirection(azimuth).charAt(0).toUpperCase() + azimuthToDirection(azimuth).slice(1);

  return (
    <div className="select-none border border-ink/15 bg-raised p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink/10 pb-3.5">
        <HudLabel>360° TDOA &amp; haptic radar</HudLabel>
        <span className="font-mono text-[11px] text-accent tabular-nums">
          {String(azimuth).padStart(3, '0')}° · {quadrantLabel} quadrant
        </span>
      </div>

      {/* Sliding GSAP Active Backdrop Pill Preset Selector */}
      <div
        ref={presetGroupRef}
        className="relative mt-3.5 grid grid-cols-4 border border-ink/10 bg-canvas p-1"
        role="group"
        aria-label="Direction presets"
      >
        <span
          ref={indicatorRef}
          aria-hidden="true"
          className="pointer-events-none absolute bottom-1 top-1 left-0 rounded-[2px] bg-pure"
          style={{ width: 0 }}
        />
        {PRESETS.map((p) => {
          const isSelected = direction === p.id;
          return (
            <button
              key={p.id}
              type="button"
              data-dir={p.id}
              onClick={() => setAlertDirection(p.id)}
              aria-pressed={isSelected}
              className={`relative z-[1] rounded-[2px] px-2 py-1.5 text-[11px] font-medium transition-colors ${
                isSelected ? 'text-[#0B0C0E]' : 'text-ink/75 hover:text-pure'
              }`}
            >
              <span className="whitespace-nowrap">{p.label}</span>
            </button>
          );
        })}
      </div>

      {/* Interactive Draggable Radar + Physical TDOA Capsule Readouts */}
      <div className="mt-4 grid grid-cols-1 items-center gap-4 sm:grid-cols-12">
        <div className="flex flex-col items-center sm:col-span-6">
          <svg
            ref={svgRef}
            width="200"
            height="200"
            viewBox="0 0 220 220"
            role="img"
            tabIndex={0}
            aria-label={`Interactive sound source direction dial currently at ${azimuth} degrees (${quadrantLabel}). Drag or use Left and Right arrow keys to rotate.`}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
                e.preventDefault();
                setAlertAzimuth(azimuth + 15);
              } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
                e.preventDefault();
                setAlertAzimuth(azimuth - 15);
              }
            }}
            onPointerDown={(e) => {
              e.preventDefault();
              draggingRef.current = true;
              (e.currentTarget as SVGSVGElement).setPointerCapture(e.pointerId);
              updateAngleFromPointer(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (!draggingRef.current) return;
              updateAngleFromPointer(e.clientX, e.clientY);
            }}
            onPointerUp={(e) => {
              draggingRef.current = false;
              try {
                (e.currentTarget as SVGSVGElement).releasePointerCapture(e.pointerId);
              } catch {}
            }}
            className="h-[188px] w-[188px] cursor-grab select-none touch-none rounded-full active:cursor-grabbing"
          >
            <circle cx="110" cy="110" r="90" fill="none" stroke="rgba(245,244,240,0.12)" strokeWidth="1" />
            <circle cx="110" cy="110" r="64" fill="none" stroke="rgba(245,244,240,0.18)" strokeWidth="1" />
            <circle cx="110" cy="110" r="36" fill="none" stroke="rgba(245,244,240,0.1)" strokeWidth="1" />
            <line x1="110" y1="20" x2="110" y2="200" stroke="rgba(245,244,240,0.08)" strokeWidth="1" />
            <line x1="20" y1="110" x2="200" y2="110" stroke="rgba(245,244,240,0.08)" strokeWidth="1" />

            <path d={buildWedgePath(azimuth, 26, 76)} fill="rgba(47,179,128,0.22)" stroke="#2FB380" strokeOpacity="0.6" strokeWidth="1" />

            {pulsing && (
              <circle
                cx="110"
                cy="110"
                r="82"
                fill="none"
                stroke="#2FB380"
                strokeWidth="2"
                className="animate-[wave-pulse_0.45s_ease-in-out_2]"
              />
            )}

            <line
              x1="110"
              y1="110"
              x2={sourcePt.x}
              y2={sourcePt.y}
              stroke="#2FB380"
              strokeWidth="1.5"
              strokeDasharray="3 3"
            />

            {CAPSULES.map((c, idx) => {
              const earliest = arrivalsUs[idx] === 0;
              return (
                <g key={c.id}>
                  <circle
                    cx={c.sx}
                    cy={c.sy}
                    r={earliest ? 5 : 3.5}
                    fill={earliest ? '#2FB380' : '#F5F4F0'}
                    fillOpacity={earliest ? 1 : 0.65}
                  />
                </g>
              );
            })}

            <circle cx="110" cy="110" r="4" fill="#FFFFFF" />
            <circle cx={sourcePt.x} cy={sourcePt.y} r="9" fill="#2FB380" stroke="#0B0C0E" strokeWidth="2.5" />
          </svg>
        </div>

        {/* Live 4-Channel µs TDOA Readout */}
        <div className="space-y-2.5 sm:col-span-6">
          <p className="font-mono text-[10.5px] uppercase tracking-[0.06em] text-ink/65">
            INMP441 arrival offset
          </p>
          <dl className="divide-y divide-ink/10 border border-ink/10 bg-canvas">
            {CAPSULES.map((c, i) => {
              const dt = arrivalsUs[i];
              const pct = Math.min(100, Math.round((dt / 525) * 100));
              return (
                <div key={c.id} className="px-3 py-2 text-[11.5px]">
                  <div className="flex items-baseline justify-between">
                    <dt className="font-mono text-ink/75">
                      {c.id} · {c.name}
                    </dt>
                    <dd
                      className={`font-mono tabular-nums ${
                        dt === 0 ? 'font-medium text-accent' : 'text-ink/80'
                      }`}
                    >
                      +{dt} µs
                    </dd>
                  </div>
                  <div className="mt-1 h-[2px] w-full bg-ink/10">
                    <div
                      className={`h-full transition-[width] duration-150 ${
                        dt === 0 ? 'bg-accent' : 'bg-ink/45'
                      }`}
                      style={{ width: `${Math.max(8, 100 - pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </dl>
        </div>
      </div>

      {/* Accessible Fine Azimuth Slider */}
      <div className="mt-4 border-t border-ink/10 pt-3.5">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="tdoa-azimuth" className="font-mono text-[11px] text-ink/75">
            Rotate sound source ({azimuth}°)
          </label>
          <button
            type="button"
            onClick={triggerHapticPulse}
            className="rounded-full border border-ink/20 px-3 py-1 text-[11px] font-medium text-pure transition-colors hover:border-accent hover:text-accent"
          >
            {pulsing ? 'Vibrating wrist...' : 'Test Haptic Pulse'}
          </button>
        </div>
        <input
          id="tdoa-azimuth"
          type="range"
          min={0}
          max={359}
          value={azimuth}
          onChange={(e) => setAlertAzimuth(Number(e.target.value))}
          className="mt-2 h-1.5 w-full cursor-pointer accent-[#2FB380]"
        />
      </div>

      {/* Status & Wrist Vibration Cadence Output */}
      <div
        className="mt-3 flex items-center justify-between gap-3 border-t border-ink/10 pt-3 text-[12px]"
        aria-live="polite"
      >
        <span className="text-ink/80">{activeStatus}</span>
        <span className="flex items-center gap-1.5 font-mono text-[11px] text-accent tabular-nums">
          <span
            aria-hidden="true"
            className={`inline-block h-2 w-2 rounded-full ${
              pulsing ? 'bg-accent animate-ping' : 'bg-accent'
            }`}
          />
          {pulsing ? '85-45-85 ms pulse' : '< 1 s response'}
        </span>
      </div>
    </div>
  );
}
