import Link from 'next/link';
import { Home, ArrowUpRight } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col bg-canvas text-ink">
      <Header />
      <main className="flex-1 flex items-center justify-center py-20 px-4">
        <div className="max-w-lg w-full text-center space-y-6">
          <p className="spec-label text-ink-muted">Error 404</p>
          <h1 className="text-4xl sm:text-5xl font-medium tracking-tight text-ink">
            Page not found
          </h1>
          <p className="text-sm leading-relaxed text-ink-secondary">
            The page you requested has moved or is no longer available. Browse our active
            collections or return to the homepage.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link href="/" className="btn-primary">
              <Home className="w-4 h-4" strokeWidth={1.5} />
              <span>Return Home</span>
            </Link>
            <Link href="/collections" className="btn-secondary">
              <span>Browse Collections</span>
              <ArrowUpRight className="w-4 h-4" strokeWidth={1.5} />
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
