import { buildPageMetadata } from '@/lib/seo/metadata';

export const metadata = buildPageMetadata({
  title: 'Collections',
  description:
    'Browse Zammel apparel collections including heavyweight brushed fleece hoodies and everyday essentials with Open Parcel delivery across Pakistan.',
  path: '/collections',
});

export default function CollectionsLayout({ children }) {
  return children;
}
