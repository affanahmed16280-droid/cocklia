import type { Metadata, Viewport } from 'next';
import { Inter, Inter_Tight, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { SmoothScrollProvider } from '@/components/SmoothScrollProvider';
import { EXTERNAL_LINKS, PRODUCT_ASSETS } from '@/config/assets';

const interTight = Inter_Tight({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-display',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500'],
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
  metadataBase: new URL(EXTERNAL_LINKS.siteUrl),
  title: 'Cochlea Cap — Feel where danger comes from',
  description:
    'Cochlea Cap is a directional haptic alert device for deaf individuals. It detects dangerous sounds and tells you their direction through vibration on your wrist — 360° awareness in under a second, without surgery.',
  openGraph: {
    title: 'Cochlea Cap — Feel where danger comes from',
    description:
      'Detects sounds above 95 dB and signals their direction on your wrist in under a second. Engineered and field-tested in Dhaka.',
    type: 'website',
    images: [PRODUCT_ASSETS.cochleaCap.png],
  },
  icons: {
    icon: PRODUCT_ASSETS.favicon,
  },
};

export const viewport: Viewport = {
  themeColor: '#0B0C0E',
  colorScheme: 'dark',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${interTight.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="bg-canvas text-ink antialiased">
        <a
          href="#main"
          className="fixed left-4 top-4 z-[200] -translate-y-24 rounded-full bg-ink px-4 py-2 font-mono text-[11px] uppercase tracking-hud text-canvas transition-transform focus:translate-y-0"
        >
          Skip to content
        </a>
        <SmoothScrollProvider>{children}</SmoothScrollProvider>
      </body>
    </html>
  );
}
