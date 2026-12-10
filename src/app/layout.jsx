import localFont from 'next/font/local';
import './globals.css';
import { Providers } from './providers';
import SchemaScript from '@/components/seo/SchemaScript';
import { buildGraph } from '@/lib/schema';
import { getRootMetadata } from '@/lib/seo/metadata';

const plusJakarta = localFont({
  variable: '--font-plusjakarta',
  display: 'swap',
  src: [
    { path: './fonts/plus-jakarta-sans-400.woff2', weight: '400', style: 'normal' },
    { path: './fonts/plus-jakarta-sans-500.woff2', weight: '500', style: 'normal' },
    { path: './fonts/plus-jakarta-sans-600.woff2', weight: '600', style: 'normal' },
  ],
});

const instrumentSerif = localFont({
  variable: '--font-instrument-serif',
  display: 'swap',
  src: [
    { path: './fonts/instrument-serif-400.woff2', weight: '400', style: 'normal' },
    { path: './fonts/instrument-serif-400-italic.woff2', weight: '400', style: 'italic' },
  ],
});

const jetbrainsMono = localFont({
  variable: '--font-jetbrains-mono',
  display: 'swap',
  src: [
    { path: './fonts/jetbrains-mono-400.woff2', weight: '400', style: 'normal' },
    { path: './fonts/jetbrains-mono-500.woff2', weight: '500', style: 'normal' },
  ],
});

export const metadata = getRootMetadata();

export const viewport = {
  themeColor: '#141413',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable}`}
    >
      <body className="antialiased">
        <SchemaScript graph={buildGraph([], { includeBase: true })} />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
