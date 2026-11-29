# Cochlea Cap — 3D Interactive Product Experience

**360° directional awareness through touch.**  
Cochlea Cap pairs `INMP441` MEMS microphones with on-device `TinyML` to detect sounds crossing a `95 dB` alert threshold and deliver directional vibration on a wristband in under 1 second — without invasive neurosurgery. Engineered and field-tested in Dhaka.

---

## Architecture & Visual System

- **Framework**: `Next.js 15` (App Router) + `React 19` + `TypeScript` + `Tailwind CSS` on a restrained 3-value matte charcoal palette (`#0B0C0E` canvas, `#121418` elevated surface, `#FFFFFF` / `#F5F4F0` typography, and sparse `#28C8B8` electric teal signal accents).
- **Typography**: `Plus Jakarta Sans` (`--font-display`), `Inter` (`--font-sans`), and `JetBrains Mono` (`--font-mono` for tabular measurements).
- **Interactive 3D Scroll Engine**: `Three.js` + `@react-three/fiber` + `@react-three/drei` (`StudioCanvas`, `CochleaHardware`, `SceneRig`) featuring ACESFilmic lighting, HDRI strip `Lightformer` softboxes, static `ContactShadows`, distinct camera beats, interactive 4-direction acoustic/haptic simulation, and full-screen damped `OrbitControls` inspection — synchronized to `GSAP` + `ScrollTrigger` + `Lenis` on a single `gsap.ticker` clock.
- **Accessibility & Motion Safety**: Full `prefers-reduced-motion` support and WebGL error boundary (`StudioStillFallback` in `src/components/WebGLErrorBoundary.tsx`).
- **Dashboard & Portal**: Preserves `public/login.html` and `public/dashboard.html` with `public/css/` styles.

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
| Brand Mark & Favicon | `public/assets/logo.png`, `public/assets/favicon.svg` | Top HUD, Footer & 3D cap emblem texture |
| Studio Hardware Renders | `public/assets/product/cochlea-cap.{webp,png}`, `public/assets/product/haptic-band.{webp,png}` | Engineering showcase plates & WebGL fallback |
| Community Story Imagery | `public/assets/story/deaf-visual-communication.jpg`, `public/assets/story/cochlear-implant-context.webp` | The Problem editorial visual storytelling |
| Dashboard Auth Pages | `public/login.html`, `public/dashboard.html` | User dashboard authentication & portal |
