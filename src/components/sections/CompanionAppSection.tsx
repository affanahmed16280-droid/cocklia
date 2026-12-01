'use client';

import React, { useRef, useState } from 'react';
import gsap from 'gsap';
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
import { scrollState, setUISection } from '@/lib/scrollStore';

gsap.registerPlugin(ScrollTrigger, useGSAP);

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
  groups: FeatureGroup[];
  previewTitle: string;
  previewBadge: string;
  previewRows: { k: string; v: string; active?: boolean }[];
}

const APP_TABS: AppTabSpec[] = [
  {
    id: 'home',
    label: 'Home',
    tagline: 'Safety dispatch, live acoustic tools, and an offline helper from the start screen.',
    previewTitle: 'Home · Safety & Hearing Tools',
    previewBadge: 'v2.1.1+5 · BLE + Telegram Ready',
    previewRows: [
      { k: 'Emergency SOS', v: 'Hold 1.5s · 5s confirm', active: true },
      { k: 'Status links', v: 'Cap BLE · Telegram · Mic' },
      { k: 'Live captions', v: 'English / Bengali · Read aloud' },
      { k: 'Sound meter', v: 'dB estimate · FFT · Peak hold' },
      { k: 'Alert monitor', v: 'Siren · Alarm · Doorbell · Baby cry' },
      { k: 'Assistant', v: 'Offline rule-based helper' },
    ],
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
    previewTitle: 'Talk · Phrase & Sentence Board',
    previewBadge: 'TTS + Circle Dispatch',
    previewRows: [
      { k: 'Categories', v: 'Needs · Feelings · Emergency', active: true },
      { k: 'Sentence builder', v: 'Multi-card chain · Speak aloud' },
      { k: 'Circle relay', v: 'Send directly via Telegram' },
      { k: 'Custom library', v: 'Personal phrase cards' },
    ],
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
    previewTitle: 'Sign · 230-Sign Library & Camera',
    previewBadge: 'On-Device MediaPipe · 0 Media Stored',
    previewRows: [
      { k: 'ASL library', v: '230 signs · 14 categories', active: true },
      { k: 'Translation', v: 'Text -> Sign · Voice -> Sign' },
      { k: 'Camera tracking', v: '21 landmarks · 22 static letters' },
      { k: 'Storage policy', v: 'No photos or videos stored' },
    ],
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
    previewTitle: 'Map · ESP32 BLE Cap & Compass',
    previewBadge: 'Front · Back · Left · Right',
    previewRows: [
      { k: 'ESP32 BLE link', v: 'Live cap telemetry & battery', active: true },
      { k: 'Sound compass', v: 'Front / back / left / right' },
      { k: 'Hardware SOS', v: 'Trigger SOS directly from cap' },
      { k: '3D view', v: 'Dedicated 3D sound-direction screen' },
    ],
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
    previewTitle: 'Circle · Contacts & Preferences',
    previewBadge: 'Bot @cochleacapbot',
    previewRows: [
      { k: 'Medical profile', v: 'Name · Phone · Blood · Note', active: true },
      { k: 'Telegram bot', v: '@cochleacapbot chat discovery' },
      { k: 'Per-contact routing', v: 'SOS alerts · Talk-board messages' },
      { k: 'Backup & logs', v: 'Weekly chart · Optional Firebase' },
    ],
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

const LIMITATIONS = [
  { label: 'Camera tracking', detail: 'Static handshapes only; J, P, Q and Z not recognised; no motion or grammar.' },
  { label: 'Live captions', detail: 'Speech recognition quality depends on the phone’s built-in speech engine.' },
  { label: 'Sound meter', detail: 'Decibel readout is an uncalibrated smartphone microphone estimate.' },
  { label: 'Alert monitor', detail: 'Heuristic audio event classifier — not a certified medical or fire safety device.' },
  { label: 'Assistant', detail: 'Offline, rule-based helper rather than generative cloud AI.' },
];

export function CompanionAppSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeTab, setActiveTab] = useState<TabKey>('home');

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

  const currentTab = APP_TABS.find((t) => t.id === activeTab) ?? APP_TABS[0];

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

        {/* Five Main Tabs Navigation Bar */}
        <div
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
                aria-selected={selected}
                aria-controls={`tabpanel-${tab.id}`}
                id={`tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`flex flex-col items-start justify-between border-r border-ink/10 px-3 py-3.5 text-left transition-colors last:border-r-0 sm:px-5 sm:py-4 ${
                  selected ? 'bg-raised' : 'hover:bg-raised/50'
                }`}
              >
                <span className="font-mono text-[10px] tabular-nums text-ink/40">
                  0{idx + 1}
                </span>
                <span
                  className={`mt-1 font-display text-[15px] font-medium tracking-[-0.02em] sm:text-[17px] ${
                    selected ? 'text-accent' : 'text-ink/65'
                  }`}
                >
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Tab Inspector */}
        <div
          id={`tabpanel-${currentTab.id}`}
          role="tabpanel"
          aria-labelledby={`tab-${currentTab.id}`}
          className="app-reveal grid grid-cols-1 gap-px border border-t-0 border-ink/15 bg-ink/10 lg:grid-cols-12"
        >
          {/* Left Architectural Specimen Summary */}
          <div className="flex flex-col justify-between bg-raised p-6 md:p-8 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between gap-2 border-b border-ink/10 pb-4">
                <div className="flex items-center gap-2">
                  <LiveDot active />
                  <HudLabel>{currentTab.previewTitle}</HudLabel>
                </div>
                <span className="font-mono text-[10px] text-accent">
                  {currentTab.previewBadge}
                </span>
              </div>

              <p className="mt-5 font-display text-[20px] font-medium leading-[1.2] tracking-[-0.02em] text-pure">
                {currentTab.tagline}
              </p>

              <dl className="mt-6 divide-y divide-ink/10 border border-ink/10 bg-canvas">
                {currentTab.previewRows.map((row) => (
                  <div
                    key={row.k}
                    className="flex items-baseline justify-between gap-4 px-4 py-3 text-[12.5px]"
                  >
                    <dt className="text-ink/50">{row.k}</dt>
                    <dd
                      className={`text-right font-mono text-[11.5px] ${
                        row.active ? 'text-accent' : 'text-ink/85'
                      }`}
                    >
                      {row.v}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-ink/10 pt-4 text-[11.5px] text-ink/45">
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
                          className="mt-[9px] h-[4px] w-[4px] shrink-0 rounded-full bg-ink/40"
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
            <span className="text-[12px] text-ink/50">
              Stated clearly so users know what each tool can and cannot guarantee today.
            </span>
          </div>

          <dl className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-5">
            {LIMITATIONS.map((lim) => (
              <div key={lim.label}>
                <dt className="font-mono text-[11px] uppercase tracking-[0.06em] text-pure">
                  {lim.label}
                </dt>
                <dd className="mt-1.5 text-[13px] leading-relaxed text-ink/60">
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
