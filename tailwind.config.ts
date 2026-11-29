import type { Config } from 'tailwindcss';

/**
 * Cochlea Cap visual language
 * - canvas: deep matte charcoal stage
 * - ink:    soft off-white for all type (use opacity steps /90 /60 /40 /20 /10 /[0.06])
 * - accent: single refined teal, reserved for live state + one word per screen at most
 */
const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        canvas: '#0B0C0E',
        raised: '#101114',
        ink: '#F5F4F0',
        accent: '#5FB3A3',
      },
      fontFamily: {
        display: ['var(--font-display)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['var(--font-sans)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      letterSpacing: {
        display: '-0.045em',
        tightest: '-0.06em',
        hud: '0.18em',
      },
      maxWidth: {
        frame: '1440px',
      },
      transitionTimingFunction: {
        quiet: 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
    },
  },
  plugins: [],
};

export default config;
