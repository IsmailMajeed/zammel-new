import { buildPageMetadata } from '@/lib/seo/metadata';

export const metadata = buildPageMetadata({
  title: 'Your Account',
  description: 'Manage your Zammel account, orders, and preferences.',
  path: '/profile',
  noindex: true,
});

export default function ProfileLayout({ children }) {
  return children;
}
