# Cochlea Cap — Directional Awareness Through Touch

**360° awareness, through touch.**  
Cochlea Cap pairs `INMP441` MEMS microphones with on-device `TinyML` to detect sounds crossing a `95 dB` alert threshold and deliver directional vibration on a wristband in under 1 second — without invasive neurosurgery. Engineered and field-tested in Dhaka alongside the **Cochlea Cap v2.1.1+5** Android companion app.

---

## Architecture & Visual System

- **Framework**: `Next.js 15` (App Router) + `React 19` + `TypeScript` + `Tailwind CSS` on a restrained matte charcoal palette (`#0B0C0E` canvas, `#121418` elevated surface, `#FFFFFF` / `#F5F4F0` typography, and sparse `#2FB380` logo emerald accents).
- **Typography**: `Plus Jakarta Sans` (`--font-display`), `Inter` (`--font-sans`), and `JetBrains Mono` (`--font-mono` for tabular measurements).
- **Cinema Video Showcase (`CinemaVideo`)**: Seamless looping, muted inline MP4 clips (`public/assets/video/*.mp4`) paired with high-resolution WebP posters (`public/assets/video/*-poster.webp`), driven viewport-safely via `IntersectionObserver`, `GSAP` + `ScrollTrigger`, and `Lenis` smooth scrolling.
- **Accessibility & Motion Safety**: Full `prefers-reduced-motion` support pauses video playback on sharp high-DPI WebP posters and disables transform choreography.
- **Dashboard & Portal**: Preserves `public/login.html` and `public/dashboard.html` with `public/css/` styles. The dashboard now shows a live **MESSAGES** feed next to **EMERGENCY SOS**, fed by the Android app's Firestore `messages` collection.

---

## Firestore Rules

The Android app writes SOS events, talk-board messages and live location to the
`cochlea-cap` Firebase project. Publish the owner-scoped rules once:

```bash
npx firebase-tools deploy --only firestore:rules
```

or paste `firestore.rules` into **Firebase Console → Firestore Database → Rules**
and press **Publish**. The rules let each signed-in user read/write only their
own `users`, `sos_events`, `messages` and `locations` documents.

---

## Local Development

```bash
npm install
npm run dev
```

Or typecheck and build for production:

```bash
npm run typecheck
npm run build
npm run start
```

---

## Deploying to Vercel

1. **Vercel Dashboard / Git Integration**:
   - **Framework Preset**: `Next.js`
   - **Build Command**: `npm run build`
   - **Output Directory**: *(default `.next`)*
2. **Vercel CLI**:
   ```bash
   vercel deploy
   ```

---

## Static Assets (`public/`)

| Asset | Path | Purpose |
| :--- | :--- | :--- |
| Brand Mark & Favicon | `public/assets/logo.png`, `public/assets/favicon.svg` | Top HUD & Footer emblem |
| Product Studio Films | `public/assets/video/{hero-studio,mems-closeup,wristband-closeup,overview-system}.mp4` | Hero, How It Works, Engineering, and Mission looping films |
| Video Posters | `public/assets/video/{hero,mems,wristband,overview}-poster.webp` | Instant initial frames & reduced-motion stills |
| OpenGraph Preview | `public/assets/product/cochlea-cap.png` | Social sharing metadata card |
| Community Story Imagery | `public/assets/story/deaf-visual-communication.jpg`, `public/assets/story/cochlear-implant-context.webp` | The Problem editorial visual storytelling |
| Dashboard Auth Pages | `public/login.html`, `public/dashboard.html` | User dashboard authentication & portal |
