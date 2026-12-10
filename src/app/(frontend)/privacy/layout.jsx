import { buildPageMetadata } from '@/lib/seo/metadata';

export const metadata = buildPageMetadata({
  title: 'Privacy Policy',
  description: 'How Zammel collects, uses, and protects your personal information.',
  path: '/privacy',
});

export default function PrivacyLayout({ children }) {
  return children;
}
