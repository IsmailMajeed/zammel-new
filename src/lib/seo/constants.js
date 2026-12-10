import BRAND from '@/utils/brandConstants';

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  BRAND.social.website ||
  'https://zammel.store'
).replace(/\/+$/, '');

export const ORG_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const DEFAULT_OG_IMAGE = `${SITE_URL}/favicon_io/android-chrome-512x512.png`;

export function absoluteUrl(path = '/') {
  if (!path) return SITE_URL;
  if (/^https?:\/\//i.test(path)) return path;
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

export function resolveAbsoluteImageUrl(url, fallback = DEFAULT_OG_IMAGE) {
  if (!url || typeof url !== 'string') return fallback;
  const trimmed = url.trim();
  if (!trimmed || trimmed.includes('placeholder-product')) return fallback;
  if (trimmed.startsWith('https://')) return trimmed;
  if (trimmed.startsWith('http://')) return trimmed.replace(/^http:\/\//i, 'https://');
  if (trimmed.startsWith('//')) return `https:${trimmed}`;
  return absoluteUrl(trimmed);
}
