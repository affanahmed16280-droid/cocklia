export interface ProductImageAsset {
  readonly webp: string;
  readonly png: string;
  readonly width: number;
  readonly height: number;
  readonly alt: string;
}

export const EXTERNAL_LINKS = {
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://cochleacap.vercel.app',
  androidApp:
    'https://drive.google.com/file/d/1_1FYEbZfdNhrjB4bIUlsegvJd4NPCz2w/view?usp=drivesdk',
  dashboardLogin: '/login.html',
} as const;

export const PRODUCT_ASSETS = {
  logo: {
    src: '/assets/logo.png',
    width: 744,
    height: 744,
    alt: 'Cochlea Cap',
  },
  favicon: '/assets/favicon.svg',
  cochleaCap: {
    webp: '/assets/product/cochlea-cap.webp',
    png: '/assets/product/cochlea-cap.png',
    width: 1400,
    height: 1045,
    alt: 'Cochlea Cap latest hardware: matte black cap with mounted INMP441 digital MEMS microphone modules and side microcontroller enclosure.',
  },
  hapticBand: {
    webp: '/assets/product/haptic-band.webp',
    png: '/assets/product/haptic-band.png',
    width: 1400,
    height: 1352,
    alt: 'Cochlea Cap haptic wristband: adjustable black band with Cochlea Cap emblem and compact tactile controller enclosure.',
  },
} as const satisfies {
  logo: { readonly src: string; readonly width: number; readonly height: number; readonly alt: string };
  favicon: string;
  cochleaCap: ProductImageAsset;
  hapticBand: ProductImageAsset;
};

export const PRELOAD_IMAGE_URLS = [
  '/assets/logo.png',
  '/assets/product/cochlea-cap.webp',
  '/assets/product/haptic-band.webp',
] as const;
