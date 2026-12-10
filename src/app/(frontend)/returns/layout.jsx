import { buildPageMetadata } from '@/lib/seo/metadata';

export const metadata = buildPageMetadata({
  title: 'Returns & Exchanges',
  description:
    '7-day return and size exchange policy at Zammel, backed by Open Parcel Before Payment on Cash on Delivery across Pakistan.',
  path: '/returns',
});

export default function ReturnsLayout({ children }) {
  return children;
}
