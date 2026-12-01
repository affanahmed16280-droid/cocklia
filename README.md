# Cochlea Cap — Scroll-Driven Product Experience

**360° directional awareness through touch.**  
Cochlea Cap pairs `INMP441` MEMS microphones with on-device `TinyML` to detect sounds crossing a `95 dB` alert threshold and deliver directional vibration on a wristband in under 1 second — without invasive neurosurgery. Engineered and field-tested in Dhaka.

---

## Architecture & Visual System

- **Framework**: `Next.js 15` (App Router) + `React 19` + `TypeScript` + `Tailwind CSS` on a restrained 3-value matte charcoal palette (`#0B0C0E` canvas, `#121418` elevated surface, `#FFFFFF` / `#F5F4F0` typography, and sparse `#28C8B8` electric teal signal accents).
- **Typography**: `Plus Jakarta Sans` (`--font-display`), `Inter` (`--font-sans`), and `JetBrains Mono` (`--font-mono` for tabular measurements).
- **Scroll-Scrubbed Cinema Engine**: `ScrollVideoCanvas` renders an optimized 181-frame `1440×810` progressive WebP sequence (`public/assets/frames/frame_0001.webp`–`frame_0181.webp`) onto a high-DPI full-viewport `<canvas>` smoothly damped and synchronized to `GSAP` + `ScrollTrigger` + `Lenis` on a single `gsap.ticker` clock, with priority keyframe preloading and seamless `#0B0C0E` edge feathering.
- **Accessibility & Motion Safety**: Full `prefers-reduced-motion` support jumping cleanly to sharp static anchor frames without continuous interpolation.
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
| Brand Mark & Favicon | `public/assets/logo.png`, `public/assets/favicon.svg` | Top HUD & Footer emblem |
| Scroll-Scrubbed Sequence | `public/assets/frames/frame_0001.webp`–`frame_0181.webp` | High-DPI `<canvas>` product sequence |
| Studio Hardware Renders | `public/assets/product/cochlea-cap.{webp,png}`, `public/assets/product/haptic-band.{webp,png}` | Engineering showcase specimen plates |
| Community Story Imagery | `public/assets/story/deaf-visual-communication.jpg`, `public/assets/story/cochlear-implant-context.webp` | The Problem editorial visual storytelling |
| Dashboard Auth Pages | `public/login.html`, `public/dashboard.html` | User dashboard authentication & portal |
