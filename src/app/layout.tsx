import type { Metadata, Viewport } from 'next';
import { Inter, JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { SmoothScrollProvider } from '@/components/SmoothScrollProvider';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600'],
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
  metadataBase: new URL('https://cochleacap.vercel.app'),
  title: 'Cochlea Cap — 360° Directional Awareness Through Touch',
  description:
    'Cochlea Cap pairs INMP441 MEMS microphones and on-device TinyML to detect sounds above 95 dB and deliver directional wrist vibration in under 1 second, extending visual strengths without surgery. Engineered and tested in Dhaka.',
  openGraph: {
    title: 'Cochlea Cap — 360° Directional Awareness Through Touch',
    description:
      'Directional haptic alert device using INMP441 MEMS microphones and on-device TinyML at a 95 dB alert threshold. Under 1 second response, engineered and tested in Dhaka.',
    type: 'website',
    images: ['/assets/product/cochlea-cap.png'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Cochlea Cap — 360° Directional Awareness Through Touch',
    description:
      'Directional haptic awareness for deaf individuals using INMP441 MEMS microphones and on-device TinyML. 95 dB threshold, under 1 second, engineered and tested in Dhaka.',
    images: ['/assets/product/cochlea-cap.png'],
  },
  icons: {
    icon: '/assets/favicon.svg',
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
      className={`${plusJakartaSans.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="bg-canvas text-ink antialiased">
        <a
          href="#main"
          className="fixed left-4 top-4 z-[200] -translate-y-24 rounded-full bg-pure px-4 py-2 text-[12px] font-medium text-canvas transition-transform focus:translate-y-0"
        >
          Skip to main content
        </a>
        <SmoothScrollProvider>{children}</SmoothScrollProvider>
      </body>
    </html>
  );
}
