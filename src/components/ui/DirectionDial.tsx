'use client';

import React from 'react';

/**
 * Top-down awareness dial — quiet 1px HUD that mirrors the 3D narrative.
 * Outer ring  = the sound field around the wearer (F / R / B / L).
 * Inner ring  = the wristband's four directional motors.
 * step: 0 detect · 1 locate · 2 alert · 3 full awareness
 */
const CX = 120;
const CY = 120;
const R_OUTER = 86;
const R_INNER = 34;

function polar(r: number, deg: number): [number, number] {
  const rad = (deg * Math.PI) / 180;
  return [CX + r * Math.sin(rad), CY - r * Math.cos(rad)];
}

function arc(r: number, from: number, to: number): string {
  const [x1, y1] = polar(r, from);
  const [x2, y2] = polar(r, to);
  const large = to - from > 180 ? 1 : 0;
  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
}

const TICKS = Array.from({ length: 36 }, (_, i) => i * 10);
const DIRS = [
  { key: 'F', deg: 0 },
  { key: 'R', deg: 90 },
  { key: 'B', deg: 180 },
  { key: 'L', deg: 270 },
];

const READOUT = ['95 dB', 'RIGHT', 'PULSE', '360°'];

export function DirectionDial({ step, className = '' }: { step: number; className?: string }) {
  const locate = step >= 1 && step < 3;
  const alert = step === 2;
  const full = step === 3;
  const wave = step === 0;

  return (
    <svg
      viewBox="0 0 240 240"
      className={className}
      role="img"
      aria-label={`Direction dial: ${['sound detected', 'direction located to the right', 'right wrist motor vibrating', 'full 360 degree awareness'][step] ?? ''}`}
    >
      {/* Sound field ring + ticks */}
      <circle cx={CX} cy={CY} r={R_OUTER} fill="none" stroke="rgba(245,244,240,0.14)" strokeWidth="1" />
      {TICKS.map((deg) => {
        const cardinal = deg % 90 === 0;
        const [x1, y1] = polar(R_OUTER, deg);
        const [x2, y2] = polar(R_OUTER + (cardinal ? 7 : 3.5), deg);
        return (
          <line
            key={deg}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke={cardinal ? 'rgba(245,244,240,0.45)' : 'rgba(245,244,240,0.16)'}
            strokeWidth="1"
          />
        );
      })}
      {DIRS.map((d) => {
        const [x, y] = polar(R_OUTER + 19, d.deg);
        const lit = (locate && d.key === 'R') || full;
        return (
          <text
            key={d.key}
            x={x}
            y={y}
            textAnchor="middle"
            dominantBaseline="central"
            className="font-mono"
            fontSize="9"
            letterSpacing="1.5"
            style={{ transition: 'fill 600ms cubic-bezier(0.16,1,0.3,1)' }}
            fill={lit ? '#F5F4F0' : 'rgba(245,244,240,0.32)'}
          >
            {d.key}
          </text>
        );
      })}

      {/* Visual field (what the wearer already sees): faint forward wedge */}
      <path
        d={`M ${CX} ${CY} L ${polar(R_OUTER, -35).join(' ')} A ${R_OUTER} ${R_OUTER} 0 0 1 ${polar(R_OUTER, 35).join(' ')} Z`}
        fill="rgba(245,244,240,0.035)"
      />

      {/* Incoming sound wavefronts from the right */}
      <g style={{ transition: 'opacity 700ms cubic-bezier(0.16,1,0.3,1)', opacity: wave ? 1 : step === 1 ? 0.25 : 0 }}>
        {[0, 1, 2].map((i) => {
          const r = 14 + i * 13;
          const sx = 236;
          const a1 = (200 * Math.PI) / 180;
          const a2 = (160 * Math.PI) / 180;
          const p1 = [sx + r * Math.cos(a1), CY + r * Math.sin(a1)];
          const p2 = [sx + r * Math.cos(a2), CY + r * Math.sin(a2)];
          return (
            <path
              key={i}
              d={`M ${p1[0].toFixed(2)} ${p1[1].toFixed(2)} A ${r} ${r} 0 0 0 ${p2[0].toFixed(2)} ${p2[1].toFixed(2)}`}
              fill="none"
              stroke="#F5F4F0"
              strokeOpacity={0.7 - i * 0.2}
              strokeWidth="1"
            />
          );
        })}
      </g>

      {/* Located quadrant */}
      <path
        d={arc(R_OUTER, 50, 130)}
        fill="none"
        stroke="#5FB3A3"
        strokeWidth="2"
        strokeLinecap="round"
        style={{ transition: 'opacity 700ms cubic-bezier(0.16,1,0.3,1)', opacity: locate ? 1 : 0 }}
      />
      {/* Full awareness ring */}
      <circle
        cx={CX}
        cy={CY}
        r={R_OUTER}
        fill="none"
        stroke="#5FB3A3"
        strokeWidth="1.5"
        style={{ transition: 'opacity 900ms cubic-bezier(0.16,1,0.3,1)', opacity: full ? 0.85 : 0 }}
      />

      {/* Wrist ring + four motors */}
      <circle cx={CX} cy={CY} r={R_INNER} fill="none" stroke="rgba(245,244,240,0.12)" strokeWidth="1" />
      {DIRS.map((d) => {
        const [x, y] = polar(R_INNER, d.deg);
        const on = alert && d.key === 'R';
        return (
          <g key={`m-${d.key}`}>
            <circle
              cx={x}
              cy={y}
              r={on ? 4 : 2.5}
              fill={on ? '#5FB3A3' : 'rgba(245,244,240,0.35)'}
              style={{ transition: 'all 500ms cubic-bezier(0.16,1,0.3,1)' }}
            />
            <circle
              cx={x}
              cy={y}
              r={10}
              fill="none"
              stroke="#5FB3A3"
              strokeWidth="1"
              style={{ transition: 'opacity 500ms ease', opacity: on ? 0.5 : 0 }}
            />
          </g>
        );
      })}

      {/* Readout */}
      <text
        x={CX}
        y={CY}
        textAnchor="middle"
        dominantBaseline="central"
        className="font-mono"
        fontSize="9.5"
        letterSpacing="1.5"
        fill="#F5F4F0"
      >
        {READOUT[step] ?? ''}
      </text>
    </svg>
  );
}
