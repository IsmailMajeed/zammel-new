import { buildPageMetadata } from '@/lib/seo/metadata';

export const metadata = buildPageMetadata({
  title: 'Shipping Information',
  description:
    'Zammel delivery timelines and rates across Pakistan: 1–2 day Lahore express (PKR 500), 3–5 day nationwide standard (PKR 300), free above PKR 5,000.',
  path: '/shipping',
});

export default function ShippingLayout({ children }) {
  return children;
}
