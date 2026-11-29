# Cochlea Cap — 3D Interactive Product Experience

**360° directional haptic awareness without surgery.**  
Cochlea Cap detects dangerous ambient sounds (>95 dB vehicle horns and sirens) using `INMP441` MEMS microphone arrays + on-device `TinyML` and delivers instant quadrant vibration alerts on a 4-motor wristband in under 1 second.

---

## Architecture & Visual System

- **Framework**: `Next.js 15` (App Router) + `React 19` + `Tailwind CSS` on a pure white studio canvas (`#FFFFFF`, `#F5F7F6` cards, `#0F1714` primary typography, `#138A72` emerald accent, `#C93B37` hazard indicators).
- **Interactive 3D Scroll Engine**: `Three.js` + `@react-three/fiber` + `@react-three/drei` (`StudioCanvas`, `CochleaHardware`, `SceneRig`) featuring a 6-panel matte cotton-twill cap, INMP441 MEMS PCB modules, MCU enclosure, 4-motor directional wristband, and animated 3D TDOA/radar wavefronts synchronized to `GSAP 3.12` + `ScrollTrigger` + `Lenis` smooth scrolling — plus an interactive **Orbit Inspect Mode** (`Inspect 3D Hardware`).
- **Accessibility & Motion Safety**: Full `prefers-reduced-motion` static layout fallback and WebGL error boundary (`StudioStillFallback` in `src/components/WebGLErrorBoundary.tsx`) backed by pure-white-studio hardware stills.
- **Dashboard & Portal**: Preserves `public/login.html` and `public/dashboard.html` with `public/css/` styles.

---

## Local Development

```bash
npm install
npm run dev
```

Or build and run the production bundle:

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

## Replaceable Studio Hardware Assets

All static assets reside under `public/`:

| Asset | Path | Purpose |
| :--- | :--- | :--- |
| Brand Mark & Favicon | `public/assets/logo.png`, `public/assets/favicon.svg` | Top HUD & Footer emblem |
| Headset Sensing Unit Render | `public/assets/product/cochlea-cap.{webp,png}` | Latest Hardware Gallery & WebGL fallback |
| Directional Wristband Render | `public/assets/product/haptic-band.{webp,png}` | Latest Hardware Gallery & WebGL fallback |
| Dashboard Auth Pages | `public/login.html`, `public/dashboard.html` | User dashboard authentication & portal |
