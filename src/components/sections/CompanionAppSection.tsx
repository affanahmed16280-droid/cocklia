'use client';

import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import {
  ArrowIcon,
  bodyL,
  bodyM,
  buttonGhost,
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
  setUISection,
  subscribeUI,
} from '@/lib/scrollStore';

gsap.registerPlugin(ScrollTrigger, Flip, useGSAP);

const ANDROID_APP_URL =
  'https://drive.google.com/file/d/1_1FYEbZfdNhrjB4bIUlsegvJd4NPCz2w/view?usp=drivesdk';

type TabKey = 'home' | 'talk' | 'sign' | 'map' | 'circle';

interface FeatureGroup {
  heading: string;
  items: string[];
}

interface AppTabSpec {
  id: TabKey;
  label: string;
  tagline: string;
  previewTitle: string;
  previewBadge: string;
  groups: FeatureGroup[];
}

const APP_TABS: AppTabSpec[] = [
  {
    id: 'home',
    label: 'Home',
    tagline: 'Safety dispatch, live acoustic tools, and an offline helper from the start screen.',
    previewTitle: 'Interactive preview · Home',
    previewBadge: 'v2.1.1+5 · BLE + Telegram Ready',
    groups: [
      {
        heading: 'Home / safety',
        items: [
          'Emergency SOS button — hold 1.5 seconds, then confirm the 5-second countdown',
          'SOS sends name, GPS location, map link, address, blood group, medical note, phone and time to Telegram',
          'Guardian / backup chat support, 30-minute live-location sharing, and “I AM SAFE” resolution message',
          'Call buttons and optional auto-call for emergency services or primary contact',
          'Cap, Telegram and microphone status, live sound-level card, today counters, recent activity, and quick actions for all tools',
        ],
      },
      {
        heading: 'Hearing tools & offline assistant',
        items: [
          'Live captions powered by the phone’s speech engine with English / Bengali support, text size, copy, and read-aloud',
          'Sound meter with dB estimate, FFT bands, sparkline, peak hold, configurable threshold, calibration, and haptics',
          'Alert monitor for fire alarm, doorbell, phone ring, alarm / timer, baby cry, speech, and loud sounds',
          'Offline, rule-based Assistant answering questions about SOS, Telegram, the cap, captions, sound tools, signing and privacy with quick prompts, screen shortcuts, and sign-avatar replies',
        ],
      },
    ],
  },
  {
    id: 'talk',
    label: 'Talk',
    tagline: 'Rapid visual communication without typing long messages in urgent moments.',
    previewTitle: 'Interactive preview · Talk',
    previewBadge: 'TTS + Circle Dispatch',
    groups: [
      {
        heading: 'Talk board capabilities',
        items: [
          'Large tap-to-speak phrase cards designed for quick one-handed selection',
          'Organized across needs, feelings, and emergency categories',
          'Multi-card sentence building spoken aloud with text-to-speech',
          'Send messages directly to your Circle through Telegram',
          'Save custom phrases tailored to daily routes and routines',
        ],
      },
    ],
  },
  {
    id: 'sign',
    label: 'Sign',
    tagline: '230-sign ASL reference, animated avatar, quiz practice, and private on-device hand tracking.',
    previewTitle: 'Interactive preview · Sign',
    previewBadge: 'On-Device MediaPipe · 0 Media Stored',
    groups: [
      {
        heading: 'Sign language library & learning',
        items: [
          '230-sign ASL library across 14 categories with searchable signs, handshape notes, and motion guidance',
          'Animated one-hand and two-hand avatar for Text -> sign, Voice -> sign, and fingerspelling unknown words',
          'A–Z guide including explicit J and Z motion descriptions, plus custom signs',
          'Learning quiz tracking day streak, mastered count, and accuracy',
        ],
      },
      {
        heading: 'Camera sign -> text (on-device)',
        items: [
          'Front or back camera powered by on-device MediaPipe hand tracking with 21-landmark overlay',
          'Recognises 22 static ASL fingerspelling letters with ambiguous handshape alternatives and sentence builder',
          'Supports custom static handshapes — with no photos or videos stored',
        ],
      },
    ],
  },
  {
    id: 'map',
    label: 'Map',
    tagline: 'Live GPS incident markers paired directly with the ESP32 BLE cap telemetry.',
    previewTitle: 'Interactive preview · Map',
    previewBadge: 'Front · Back · Left · Right',
    groups: [
      {
        heading: 'Map & Bluetooth cap integration',
        items: [
          'Live safety map displaying current location and saved SOS markers',
          'Direct ESP32 BLE cap connection with live battery display',
          'Front / back / left / right sound-direction compass plus dedicated 3D sound-direction screen',
          'Hardware SOS trigger forwarded straight from the physical cap',
        ],
      },
    ],
  },
  {
    id: 'circle',
    label: 'Circle',
    tagline: 'Trusted contacts, @cochleacapbot Telegram discovery, and offline-ready safety settings.',
    previewTitle: 'Interactive preview · Circle',
    previewBadge: 'Bot @cochleacapbot',
    groups: [
      {
        heading: 'Circle & settings',
        items: [
          'Medical profile storing name, phone, blood group, and medical note alongside primary emergency contact',
          'Emergency contacts with phone, relationship, Telegram chat ID, contact call, and Telegram test buttons',
          'Built-in @cochleacapbot Telegram chat discovery with per-contact Receive SOS alerts and Receive talk-board toggles',
          'Configurable emergency number, auto-call, live location, spoken confirmation, haptics, dark mode, and TTS settings',
          'Activity history, weekly chart, optional Firebase backup, and offline mode',
        ],
      },
    ],
  },
];

const PHRASE_CHIPS = [
  { cat: 'Needs', label: 'Please speak slowly' },
  { cat: 'Needs', label: 'I use sign / text' },
  { cat: 'Emergency', label: 'Call my primary contact' },
  { cat: 'Emergency', label: 'Need medical help' },
  { cat: 'Feelings', label: 'I am safe now' },
];

const SAMPLE_SIGNS = [
  { word: 'Hello', hand: 'Open palm (B)', motion: 'Salute outward from forehead' },
  { word: 'Help', hand: 'Thumbs-up on flat palm', motion: 'Both hands lift upward once' },
  { word: 'Stop', hand: 'Flat blade hand', motion: 'Chops sharply onto open palm' },
  { word: 'Emergency', hand: 'E handshape', motion: 'Rapid shake side-to-side' },
  { word: 'Doctor', hand: 'D / M fingertips', motion: 'Tap inner wrist pulse point' },
  { word: 'Water', hand: 'W three-finger shape', motion: 'Tap index finger twice at chin' },
  { word: 'Safe', hand: 'Crossed S fists', motion: 'Uncross outward to chest level' },
  { word: 'Thank You', hand: 'Flat hand', motion: 'Extend forward from chin' },
];

const LIMITATIONS = [
  { label: 'Camera tracking', detail: 'Static handshapes only; J, P, Q and Z not recognised; no motion or grammar.' },
  { label: 'Live captions', detail: 'Speech recognition quality depends on the phone’s built-in speech engine.' },
  { label: 'Sound meter', detail: 'Decibel readout is an uncalibrated smartphone microphone estimate.' },
  { label: 'Alert monitor', detail: 'Heuristic audio event classifier — not a certified medical or fire safety device.' },
  { label: 'Assistant', detail: 'Offline, rule-based helper rather than generative cloud AI.' },
];

export function CompanionAppSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const tabListRef = useRef<HTMLDivElement>(null);
  const underlineRef = useRef<HTMLSpanElement>(null);
  const panelBodyRef = useRef<HTMLDivElement>(null);
  const holdTimerRef = useRef<number | null>(null);
  const holdStartRef = useRef<number>(0);

  const [activeTab, setActiveTab] = useState<TabKey>('home');
  const [sosStage, setSosStage] = useState<'idle' | 'holding' | 'countdown' | 'resolved'>('idle');
  const [holdPct, setHoldPct] = useState(0);
  const [countdownSec, setCountdownSec] = useState(5);

  const [sentence, setSentence] = useState<string[]>(['Please speak slowly']);
  const [signQuery, setSignQuery] = useState('');
  const [selectedSignWord, setSelectedSignWord] = useState('Hello');

  const [direction, setDirection] = useState<AlertDirection>('right');
  const [primarySos, setPrimarySos] = useState(true);
  const [primaryTalk, setPrimaryTalk] = useState(true);
  const [backupSos, setBackupSos] = useState(true);
  const [backupTalk, setBackupTalk] = useState(false);

  useEffect(() => {
    return subscribeUI((ui) => {
      setDirection(ui.alertDirection);
    });
  }, []);

  // Countdown tick for interactive SOS preview
  useEffect(() => {
    if (sosStage !== 'countdown') return;
    if (countdownSec <= 0) return;
    const t = window.setTimeout(() => setCountdownSec((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearTimeout(t);
  }, [sosStage, countdownSec]);

  useGSAP(
    () => {
      if (!sectionRef.current) return;

      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top center',
        end: 'bottom center',
        onEnter: () => setUISection(5),
        onEnterBack: () => setUISection(5),
      });

      if (scrollState.reducedMotion) return;

      gsap.from('.app-reveal', {
        y: 24,
        opacity: 0,
        duration: 0.8,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 80%',
          once: true,
        },
      });
    },
    { scope: sectionRef }
  );

  // Smooth GSAP Flip active tab underline glider + entrance animation
  useEffect(() => {
    const bar = underlineRef.current;
    const list = tabListRef.current;
    if (bar && list) {
      const targetTab = list.querySelector<HTMLElement>(`#tab-${activeTab}`);
      if (targetTab && bar.parentElement !== targetTab) {
        if (!scrollState.reducedMotion) {
          const state = Flip.getState(bar);
          targetTab.appendChild(bar);
          Flip.from(state, { duration: 0.34, ease: 'power3.out' });
        } else {
          targetTab.appendChild(bar);
        }
      }
    }

    if (panelBodyRef.current && !scrollState.reducedMotion) {
      gsap.fromTo(
        panelBodyRef.current,
        { opacity: 0.4, y: 8 },
        { opacity: 1, y: 0, duration: 0.28, ease: 'power2.out' }
      );
    }
  }, [activeTab]);

  const startHold = () => {
    if (sosStage === 'countdown') return;
    setSosStage('holding');
    holdStartRef.current = performance.now();
    if (holdTimerRef.current) window.clearInterval(holdTimerRef.current);
    holdTimerRef.current = window.setInterval(() => {
      const elapsed = performance.now() - holdStartRef.current;
      const pct = Math.min(100, Math.round((elapsed / 1500) * 100));
      setHoldPct(pct);
      if (pct >= 100) {
        if (holdTimerRef.current) window.clearInterval(holdTimerRef.current);
        holdTimerRef.current = null;
        setCountdownSec(5);
        setSosStage('countdown');
      }
    }, 30);
  };

  const cancelHold = () => {
    if (holdTimerRef.current) {
      window.clearInterval(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    if (sosStage === 'holding') {
      setHoldPct(0);
      setSosStage('idle');
    }
  };

  const handleTabKeyDown = (e: React.KeyboardEvent, idx: number) => {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % APP_TABS.length;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + APP_TABS.length) % APP_TABS.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = APP_TABS.length - 1;

    if (nextIdx !== null) {
      e.preventDefault();
      const nextTab = APP_TABS[nextIdx];
      setActiveTab(nextTab.id);
      window.requestAnimationFrame(() => {
        document.getElementById(`tab-${nextTab.id}`)?.focus();
      });
    }
  };

  const currentTab = APP_TABS.find((t) => t.id === activeTab) ?? APP_TABS[0];
  const filteredSigns = SAMPLE_SIGNS.filter((s) =>
    s.word.toLowerCase().includes(signQuery.trim().toLowerCase())
  );
  const activeSign =
    SAMPLE_SIGNS.find((s) => s.word === selectedSignWord) ?? filteredSigns[0] ?? SAMPLE_SIGNS[0];

  const circumference = 2 * Math.PI * 26;
  const ringOffset = circumference - (holdPct / 100) * circumference;

  return (
    <section
      ref={sectionRef}
      id="app"
      aria-labelledby="app-heading"
      className="relative z-10 border-t border-ink/10 bg-canvas py-24 md:py-36"
    >
      <Frame>
        <header className="app-reveal grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <SectionLabel className="mb-5">Companion app · v2.1.1+5</SectionLabel>
            <h2 id="app-heading" className={displayL}>
              Built to work alongside the cap every day.
            </h2>
          </div>
          <div className="lg:col-span-5 lg:flex lg:flex-col lg:items-end">
            <p className={`text-pretty ${bodyL} lg:text-right`}>
              Cochlea Cap v2.1.1+5 pairs tactile cap awareness with offline safety dispatch, sign
              tools, live captions, and Bluetooth telemetry across five focused tabs.
            </p>
            <a
              href={ANDROID_APP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={`mt-5 ${buttonGhost}`}
            >
              Download Android App
              <ArrowIcon direction="up-right" />
            </a>
          </div>
        </header>

        {/* WAI-ARIA APG Tabs Navigation Bar with Flip-Animated Underline */}
        <div
          ref={tabListRef}
          className="app-reveal mt-12 grid grid-cols-5 border border-ink/15 bg-canvas"
          role="tablist"
          aria-label="Cochlea Cap v2.1.1+5 companion app tabs"
        >
          {APP_TABS.map((tab, idx) => {
            const selected = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`tab-${tab.id}`}
                tabIndex={selected ? 0 : -1}
                aria-selected={selected}
                aria-controls={`tabpanel-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
                className={`relative flex flex-col items-start justify-between border-r border-ink/10 px-3 py-3.5 text-left transition-colors last:border-r-0 sm:px-5 sm:py-4 ${
                  selected ? 'bg-raised' : 'hover:bg-raised/50'
                }`}
              >
                <span className="font-mono text-[10px] tabular-nums text-ink/65">
                  0{idx + 1}
                </span>
                <span
                  className={`mt-1 font-display text-[15px] font-medium tracking-[-0.02em] sm:text-[17px] ${
                    selected ? 'text-accent' : 'text-ink/75'
                  }`}
                >
                  {tab.label}
                </span>
                {selected && (
                  <span
                    ref={underlineRef}
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-[2px] bg-accent"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Active Tabpanel Inspector */}
        <div
          ref={panelBodyRef}
          id={`tabpanel-${currentTab.id}`}
          role="tabpanel"
          tabIndex={0}
          aria-labelledby={`tab-${currentTab.id}`}
          className="app-reveal grid grid-cols-1 gap-px border border-t-0 border-ink/15 bg-ink/10 lg:grid-cols-12"
        >
          {/* Left Interactive Simulator Specimen */}
          <div className="flex flex-col justify-between bg-raised p-6 md:p-8 lg:col-span-5">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink/10 pb-4">
                <div className="flex items-center gap-2">
                  <LiveDot active />
                  <HudLabel>{currentTab.previewTitle}</HudLabel>
                </div>
                <span className="font-mono text-[10px] text-accent">
                  {currentTab.previewBadge}
                </span>
              </div>

              <p className="mt-4 font-display text-[18px] font-medium leading-[1.25] tracking-[-0.02em] text-pure">
                {currentTab.tagline}
              </p>

              {/* Tab-Specific Real Interactive UI Widget */}
              <div className="mt-5 border border-ink/10 bg-canvas p-4">
                {activeTab === 'home' && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="font-mono text-[10.5px] uppercase tracking-[0.06em] text-ink/65">
                          Emergency SOS Dispatch
                        </p>
                        <p className="mt-1 text-[12.5px] text-ink/80">
                          {sosStage === 'idle' && 'Hold 1.5s button (or activate below) to test SOS.'}
                          {sosStage === 'holding' && `Holding ${holdPct}% — keep holding 1.5s...`}
                          {sosStage === 'countdown' &&
                            (countdownSec > 0
                              ? `Confirming SOS in ${countdownSec}s...`
                              : 'Telegram SOS dispatched (@cochleacapbot)')}
                          {sosStage === 'resolved' && 'Sent “I AM SAFE” resolution to Circle.'}
                        </p>
                      </div>

                      <button
                        type="button"
                        onPointerDown={startHold}
                        onPointerUp={cancelHold}
                        onPointerLeave={cancelHold}
                        onClick={() => {
                          if (sosStage === 'idle') {
                            setHoldPct(100);
                            setCountdownSec(5);
                            setSosStage('countdown');
                          }
                        }}
                        aria-label="Test 1.5 second hold SOS countdown"
                        className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-ink/20 bg-raised text-[11px] font-medium text-pure"
                      >
                        <svg
                          viewBox="0 0 60 60"
                          className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
                          aria-hidden="true"
                        >
                          <circle
                            cx="30"
                            cy="30"
                            r="26"
                            fill="none"
                            stroke="rgba(47,179,128,0.2)"
                            strokeWidth="2.5"
                          />
                          <circle
                            cx="30"
                            cy="30"
                            r="26"
                            fill="none"
                            stroke="#2FB380"
                            strokeWidth="2.5"
                            strokeDasharray={circumference}
                            strokeDashoffset={ringOffset}
                          />
                        </svg>
                        <span className="font-mono text-[11px]">SOS</span>
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-ink/10 pt-3 text-[11.5px]">
                      <span className="font-mono text-ink/65">
                        Payload: GPS · Blood · Medical note
                      </span>
                      {sosStage === 'countdown' || sosStage === 'resolved' ? (
                        <button
                          type="button"
                          onClick={() => {
                            if (sosStage === 'countdown') setSosStage('resolved');
                            else {
                              setSosStage('idle');
                              setHoldPct(0);
                            }
                          }}
                          className="rounded-full bg-accent px-3 py-1 font-mono text-[10.5px] font-medium text-canvas"
                        >
                          {sosStage === 'countdown' ? 'Send I AM SAFE' : 'Reset'}
                        </button>
                      ) : (
                        <span className="font-mono text-[10.5px] text-accent">
                          Cap + Telegram linked
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {activeTab === 'talk' && (
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between border-b border-ink/10 pb-2.5">
                      <HudLabel>Sentence preview</HudLabel>
                      <button
                        type="button"
                        onClick={() => setSentence([])}
                        className="font-mono text-[10.5px] text-ink/70 hover:text-pure"
                      >
                        Clear
                      </button>
                    </div>
                    <p
                      className="min-h-[2.75rem] border border-ink/10 bg-raised px-3 py-2 text-[13px] text-pure"
                      aria-live="polite"
                    >
                      {sentence.length > 0 ? sentence.join(' · ') : 'Tap phrase cards below to compose...'}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {PHRASE_CHIPS.map((c) => (
                        <button
                          key={c.label}
                          type="button"
                          onClick={() => setSentence((prev) => [...prev.slice(-3), c.label])}
                          className="rounded-full border border-ink/20 px-2.5 py-1 text-[11px] text-ink/85 transition-colors hover:border-accent hover:text-pure"
                        >
                          + {c.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {activeTab === 'sign' && (
                  <div className="space-y-3">
                    <div>
                      <label htmlFor="asl-filter" className="font-mono text-[10.5px] text-ink/70">
                        Search 230-sign ASL preview (8 sample cards)
                      </label>
                      <input
                        id="asl-filter"
                        type="search"
                        value={signQuery}
                        onChange={(e) => setSignQuery(e.target.value)}
                        placeholder="Search Hello, Help, Stop, Safe..."
                        className="mt-1.5 w-full border border-ink/15 bg-raised px-3 py-1.5 text-[12.5px] text-pure placeholder:text-ink/50"
                      />
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {filteredSigns.map((s) => (
                        <button
                          key={s.word}
                          type="button"
                          onClick={() => setSelectedSignWord(s.word)}
                          aria-pressed={activeSign.word === s.word}
                          className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors ${
                            activeSign.word === s.word
                              ? 'bg-pure text-canvas'
                              : 'border border-ink/15 text-ink/75 hover:text-pure'
                          }`}
                        >
                          {s.word}
                        </button>
                      ))}
                    </div>
                    <div className="flex items-center justify-between gap-4 border-t border-ink/10 pt-3">
                      <div>
                        <p className="font-display text-[15px] font-medium text-pure">
                          {activeSign.word}
                        </p>
                        <p className="text-[11.5px] text-accent">{activeSign.hand}</p>
                        <p className="mt-0.5 text-[11.5px] text-ink/75">{activeSign.motion}</p>
                      </div>
                      {/* Minimal 21-landmark hand tracking wireframe */}
                      <svg
                        width="56"
                        height="56"
                        viewBox="0 0 64 64"
                        fill="none"
                        aria-label="21-landmark on-device hand tracking wireframe schematic"
                        className="shrink-0"
                      >
                        <polyline points="32,54 22,42 18,22" stroke="#2FB380" strokeWidth="1.2" />
                        <polyline points="32,54 28,36 28,12" stroke="#2FB380" strokeWidth="1.2" />
                        <polyline points="32,54 36,36 37,10" stroke="#2FB380" strokeWidth="1.2" />
                        <polyline points="32,54 44,38 46,16" stroke="#2FB380" strokeWidth="1.2" />
                        <polyline points="32,54 48,44 54,32" stroke="#2FB380" strokeWidth="1.2" />
                        {[
                          [32, 54], [22, 42], [18, 22], [28, 36], [28, 12],
                          [36, 36], [37, 10], [44, 38], [46, 16], [48, 44], [54, 32],
                        ].map(([cx, cy], idx) => (
                          <circle key={idx} cx={cx} cy={cy} r="2" fill="#FFFFFF" />
                        ))}
                      </svg>
                    </div>
                  </div>
                )}

                {activeTab === 'map' && (
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between text-[11.5px]">
                      <span className="font-mono text-ink/70">ESP32 BLE · Connected</span>
                      <span className="font-mono text-accent">Battery 88%</span>
                    </div>
                    <div className="grid grid-cols-4 gap-1" role="group" aria-label="Companion map compass direction">
                      {(['front', 'right', 'back', 'left'] as AlertDirection[]).map((d) => (
                        <button
                          key={d}
                          type="button"
                          onClick={() => setAlertDirection(d)}
                          aria-pressed={direction === d}
                          className={`rounded-[2px] border px-2 py-1.5 font-mono text-[11px] uppercase transition-colors ${
                            direction === d
                              ? 'border-accent bg-accent text-canvas'
                              : 'border-ink/15 text-ink/75 hover:text-pure'
                          }`}
                        >
                          {d === 'back' ? 'Behind' : d}
                        </button>
                      ))}
                    </div>
                    <div className="flex items-center justify-between border-t border-ink/10 pt-2.5 font-mono text-[11px] text-ink/75">
                      <span>Saved SOS marker: 23.7808° N, 90.4192° E</span>
                      <span className="text-accent">3D screen ready</span>
                    </div>
                  </div>
                )}

                {activeTab === 'circle' && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between border-b border-ink/10 pb-2 text-[11.5px]">
                      <span className="text-pure font-medium">Primary guardian · Telegram</span>
                      <span className="font-mono text-accent">@cochleacapbot</span>
                    </div>
                    <div className="space-y-2 text-[12px]">
                      <div className="flex items-center justify-between">
                        <span className="text-ink/80">Primary: Receive SOS alerts</span>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={primarySos}
                          onClick={() => setPrimarySos((v) => !v)}
                          className={`rounded-full px-2.5 py-0.5 font-mono text-[10.5px] ${
                            primarySos ? 'bg-accent text-canvas' : 'border border-ink/20 text-ink/70'
                          }`}
                        >
                          {primarySos ? 'ON' : 'OFF'}
                        </button>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-ink/80">Primary: Receive talk-board</span>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={primaryTalk}
                          onClick={() => setPrimaryTalk((v) => !v)}
                          className={`rounded-full px-2.5 py-0.5 font-mono text-[10.5px] ${
                            primaryTalk ? 'bg-accent text-canvas' : 'border border-ink/20 text-ink/70'
                          }`}
                        >
                          {primaryTalk ? 'ON' : 'OFF'}
                        </button>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-ink/80">Backup: Receive SOS alerts</span>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={backupSos}
                          onClick={() => setBackupSos((v) => !v)}
                          className={`rounded-full px-2.5 py-0.5 font-mono text-[10.5px] ${
                            backupSos ? 'bg-accent text-canvas' : 'border border-ink/20 text-ink/70'
                          }`}
                        >
                          {backupSos ? 'ON' : 'OFF'}
                        </button>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-ink/80">Backup: Receive talk-board</span>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={backupTalk}
                          onClick={() => setBackupTalk((v) => !v)}
                          className={`rounded-full px-2.5 py-0.5 font-mono text-[10.5px] ${
                            backupTalk ? 'bg-accent text-canvas' : 'border border-ink/20 text-ink/70'
                          }`}
                        >
                          {backupTalk ? 'ON' : 'OFF'}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-ink/10 pt-4 text-[11.5px] text-ink/65">
              <span>Cochlea Cap v2.1.1+5</span>
              <span className="font-mono">Offline-capable safety core</span>
            </div>
          </div>

          {/* Right Detailed Feature Breakdown */}
          <div className="bg-canvas p-6 md:p-8 lg:col-span-7">
            <div className="space-y-8">
              {currentTab.groups.map((group) => (
                <div key={group.heading}>
                  <HudLabel className="mb-3.5 text-accent">{group.heading}</HudLabel>
                  <ul className="space-y-2.5">
                    {group.items.map((item) => (
                      <li key={item} className={`flex items-start gap-3 ${bodyM}`}>
                        <span
                          aria-hidden="true"
                          className="mt-[9px] h-[4px] w-[4px] shrink-0 rounded-full bg-ink/50"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Honest Current Limitations Strip */}
        <div className="app-reveal mt-10 border border-ink/10 bg-raised p-6 md:p-8">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-ink/10 pb-4">
            <HudLabel>Current limitations (v2.1.1+5)</HudLabel>
            <span className="text-[12px] text-ink/65">
              Stated clearly so users know what each tool can and cannot guarantee today.
            </span>
          </div>

          <dl className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-5">
            {LIMITATIONS.map((lim) => (
              <div key={lim.label}>
                <dt className="font-mono text-[11px] uppercase tracking-[0.06em] text-pure">
                  {lim.label}
                </dt>
                <dd className="mt-1.5 text-[13px] leading-relaxed text-ink/75">
                  {lim.detail}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </Frame>
    </section>
  );
}
