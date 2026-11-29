import type { Metadata, Viewport } from 'next';
import { Inter, JetBrains_Mono, Space_Grotesk } from 'next/font/google';
import './globals.css';
import { SmoothScrollProvider } from '@/components/SmoothScrollProvider';

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-display',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://cochlecap.pages.dev'),
  title: 'Cochlea Cap — 360° Directional Haptic Awareness Without Surgery',
  description:
    'Cochlea Cap is a directional haptic alert device for deaf individuals. Powered by INMP441 MEMS microphone arrays and on-device TinyML, it detects dangerous sounds and signals their direction on a wristband — full 360° situational awareness without surgery.',
  openGraph: {
    title: 'Cochlea Cap — Directional Haptic Alert System',
    description:
      'Detects dangerous sounds (>95 dB) and delivers directional vibration on your wrist in under a second. Engineered and field-tested in Dhaka.',
    type: 'website',
    images: ['/assets/product/cochlea-cap.png'],
  },
  icons: {
    icon: '/assets/favicon.svg',
  },
};

export const viewport: Viewport = {
  themeColor: '#FFFFFF',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="bg-white text-[#0F1714] antialiased selection:bg-[#1FA88F]/25">
        <a
          href="#main"
          className="fixed left-4 top-4 z-[200] -translate-y-24 bg-[#0F382C] px-4 py-2 font-mono text-xs font-medium uppercase tracking-widest text-white transition-transform focus:translate-y-0"
        >
          Skip to main content
        </a>
        <SmoothScrollProvider>{children}</SmoothScrollProvider>
      </body>
    </html>
  );
}
