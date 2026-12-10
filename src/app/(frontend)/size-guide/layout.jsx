import { buildPageMetadata } from '@/lib/seo/metadata';

export const metadata = buildPageMetadata({
  title: 'Size Guide',
  description:
    'Zammel hoodie size chart in inches (S to XXL) with chest, garment length, sleeve measurements, and fit guidance.',
  path: '/size-guide',
});

export default function SizeGuideLayout({ children }) {
  return children;
}
