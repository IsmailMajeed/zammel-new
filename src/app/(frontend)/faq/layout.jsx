import { buildPageMetadata } from '@/lib/seo/metadata';

export const metadata = buildPageMetadata({
  title: 'Frequently Asked Questions',
  description:
    'Answers on Zammel Open Parcel COD inspection, Pakistan delivery times, 320 GSM hoodie sizing, and 7-day returns or exchanges.',
  path: '/faq',
});

export default function FAQLayout({ children }) {
  return children;
}
