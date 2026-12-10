import BRAND from '@/utils/brandConstants';
import { SITE_URL, absoluteUrl, resolveAbsoluteImageUrl } from './constants';

export function plainText(input = '', max = 160) {
  const cleaned = String(input)
    .replace(/<[^>]+>/g, ' ')
    .replace(/\u00a0/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/[“”«»]/g, "'")
    .replace(/[‘’]/g, "'")
    .replace(/"/g, "'")
    .replace(/\s+/g, ' ')
    .trim();

  if (cleaned.length <= max) return cleaned;
  const slice = cleaned.slice(0, max - 1);
  const lastSpace = slice.lastIndexOf(' ');
  const trimmed = lastSpace > max * 0.6 ? slice.slice(0, lastSpace) : slice;
  return `${trimmed.trimEnd()}…`;
}

export function clampDescription(input = '') {
  const text = plainText(input, Number.POSITIVE_INFINITY);
  if (!text) {
    return 'Shop heavyweight fleece hoodies and everyday apparel from Zammel in Pakistan. Open parcel before payment on cash on delivery.';
  }
  return plainText(text, 160);
}

export function buildPageMetadata({
  title,
  description,
  path = '/',
  image,
  imageAlt,
  ogType = 'website',
  noindex = false,
  absoluteTitle = false,
}) {
  const canonical = absoluteUrl(path);
  const resolvedTitle = plainText(title || BRAND.name, 70);
  const finalTitle = absoluteTitle ? resolvedTitle : `${resolvedTitle} | ${BRAND.name}`;
  const finalDescription = clampDescription(description);
  const ogImage = resolveAbsoluteImageUrl(image);

  return {
    title: { absolute: finalTitle },
    description: finalDescription,
    ...(noindex
      ? {
          robots: {
            index: false,
            follow: false,
            googleBot: { index: false, follow: false },
          },
        }
      : {
          robots: {
            index: true,
            follow: true,
            googleBot: {
              index: true,
              follow: true,
              'max-image-preview': 'large',
              'max-snippet': -1,
              'max-video-preview': -1,
            },
          },
        }),
    alternates: {
      canonical,
    },
    openGraph: {
      type: ogType,
      locale: 'en_PK',
      url: canonical,
      siteName: BRAND.name,
      title: finalTitle,
      description: finalDescription,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: imageAlt || resolvedTitle,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: finalTitle,
      description: finalDescription,
      images: [ogImage],
    },
  };
}

export function getRootMetadata() {
  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: `${BRAND.name} | Heavyweight Fleece & Streetwear Pakistan`,
      template: `%s | ${BRAND.name}`,
    },
    description:
      'Shop heavyweight fleece hoodies and everyday apparel from Zammel in Pakistan. Inspect your parcel before paying with Open Parcel COD.',
    keywords: BRAND.meta?.keywords,
    authors: BRAND.meta?.authors,
    creator: BRAND.name,
    publisher: BRAND.name,
    manifest: '/favicon_io/site.webmanifest',
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
    openGraph: {
      type: 'website',
      locale: 'en_PK',
      url: SITE_URL,
      siteName: BRAND.name,
      title: `${BRAND.name} | Heavyweight Fleece & Streetwear Pakistan`,
      description:
        'Heavyweight brushed cotton hoodies and streetwear across Pakistan with Open Parcel Delivery — check first, then pay.',
      images: [
        {
          url: `${SITE_URL}/favicon_io/android-chrome-512x512.png`,
          width: 512,
          height: 512,
          alt: `${BRAND.name} Brand Mark`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${BRAND.name} | Heavyweight Fleece & Streetwear Pakistan`,
      description:
        'Heavyweight brushed cotton hoodies and streetwear across Pakistan with Open Parcel Delivery — check first, then pay.',
      images: [`${SITE_URL}/favicon_io/android-chrome-512x512.png`],
    },
    icons: {
      icon: [
        { url: '/icon.svg', type: 'image/svg+xml' },
        { url: '/favicon_io/favicon-32x32.png', type: 'image/png', sizes: '32x32' },
        { url: '/favicon_io/favicon-16x16.png', type: 'image/png', sizes: '16x16' },
      ],
      shortcut: ['/icon.svg'],
      apple: [{ url: '/favicon_io/apple-touch-icon.png', sizes: '180x180' }],
    },
    verification: {
      google: 'google-site-verification=oss8mpypPHNgCmtWXrShnphNuR6niSJSXiwEzwSp8dE',
    },
  };
}
