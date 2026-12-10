import { buildPageMetadata } from '@/lib/seo/metadata';

export const metadata = buildPageMetadata({
  title: 'About Zammel',
  description:
    'Learn about Zammel, Pakistan’s heavyweight fleece label built around Open Parcel Delivery — inspect your order before paying.',
  path: '/about',
});

export default function AboutLayout({ children }) {
  return children;
}
