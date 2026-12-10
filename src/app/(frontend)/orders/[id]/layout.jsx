import { buildPageMetadata } from '@/lib/seo/metadata';

export const metadata = buildPageMetadata({
  title: 'Order Details',
  description: 'View your Zammel order summary and delivery details.',
  path: '/orders',
  noindex: true,
});

export default function OrderLayout({ children }) {
  return children;
}
