import { buildPageMetadata } from '@/lib/seo/metadata';

export const metadata = buildPageMetadata({
  title: 'Contact',
  description:
    'Reach the Zammel studio in Valencia Town, Lahore by email, phone, or message for sizing, order, and delivery support.',
  path: '/contact',
});

export default function ContactLayout({ children }) {
  return children;
}
