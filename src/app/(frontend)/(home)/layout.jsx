import { buildPageMetadata } from '@/lib/seo/metadata';

export const metadata = buildPageMetadata({
  title: 'Zammel | Heavyweight Fleece & Streetwear Pakistan',
  description:
    'Shop 320 GSM brushed fleece hoodies and everyday apparel across Pakistan. Open your parcel and check quality before paying with Open Parcel COD.',
  path: '/',
  absoluteTitle: true,
});

export default function HomeLayout({ children }) {
  return children;
}
