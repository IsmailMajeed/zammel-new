import { buildPageMetadata } from '@/lib/seo/metadata';

export const metadata = buildPageMetadata({
  title: 'Terms of Service',
  description: 'Terms and conditions for shopping with Zammel across Pakistan.',
  path: '/terms',
});

export default function TermsLayout({ children }) {
  return children;
}
