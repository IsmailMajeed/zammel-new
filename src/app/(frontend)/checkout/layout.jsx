import { buildPageMetadata } from '@/lib/seo/metadata';

export const metadata = buildPageMetadata({
  title: 'Checkout',
  description: 'Complete your Zammel order with Open Parcel Cash on Delivery.',
  path: '/checkout',
  noindex: true,
});

export default function CheckoutLayout({ children }) {
  return children;
}
