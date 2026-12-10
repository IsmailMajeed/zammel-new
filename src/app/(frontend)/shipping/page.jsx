import Link from 'next/link';
import { Truck, Package } from 'lucide-react';
import BRAND from '@/utils/brandConstants';
import SchemaScript from '@/components/seo/SchemaScript';
import AnswerCapsule from '@/components/seo/AnswerCapsule';
import KineticButton from '@/components/motion/KineticButton';
import { buildBreadcrumbSchema, buildGraph } from '@/lib/schema';

export default function ShippingPage() {
  const graph = buildGraph([
    buildBreadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'Shipping', path: '/shipping' },
    ]),
  ]);

  return (
    <main className="min-h-screen bg-canvas text-ink">
      <SchemaScript graph={graph} />

      <section className="border-b border-hairline bg-sage/35">
        <div className="container max-w-5xl py-10 md:py-14">
          <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-2 text-xs text-ink-secondary">
            <Link href="/" className="hover:text-burgundy transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="font-medium text-burgundy">Shipping</span>
          </nav>

          <p className="spec-label text-burgundy mb-2">Logistics · Pakistan</p>
          <h1 className="text-3xl md:text-4xl font-medium tracking-[-0.02em] text-ink">
            Shipping Information
          </h1>
          <AnswerCapsule
            className="mt-3 max-w-2xl"
            text="All Zammel orders dispatch from Lahore within 1–2 business days. Standard shipping is PKR 300 (3–5 days, free above PKR 5,000) and Express is PKR 500 (1–2 days)."
          />
        </div>
      </section>

      <div className="container max-w-5xl py-12 md:py-16 space-y-12">
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-2xl border border-hairline bg-surface p-6 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-cream text-burgundy">
                  <Truck className="w-4 h-4" strokeWidth={1.6} />
                </span>
                <h2 className="text-base font-medium text-ink">Standard Shipping</h2>
              </div>
              <span className="spec-label rounded bg-cream px-2.5 py-1 text-burgundy">
                Free 5,000+
              </span>
            </div>
            <p className="text-base font-medium tabular-nums text-burgundy">
              PKR 300 · 3–5 business days
            </p>
            <p className="text-xs leading-relaxed text-ink-secondary">
              Nationwide delivery across Pakistan. Automatically free on orders above PKR 5,000.
            </p>
          </div>

          <div className="rounded-2xl border border-cream/20 bg-obsidian text-cream p-6 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-obsidian-surface text-cream">
                  <Package className="w-4 h-4" strokeWidth={1.6} />
                </span>
                <h2 className="text-base font-medium text-surface">Express Shipping</h2>
              </div>
              <span className="spec-label rounded bg-cream px-2.5 py-1 text-burgundy">
                Major Cities
              </span>
            </div>
            <p className="text-base font-medium tabular-nums text-cream">
              PKR 500 · 1–2 business days
            </p>
            <p className="text-xs leading-relaxed text-cream/80">
              Priority courier dispatch for Lahore, Karachi, Islamabad, and Rawalpindi.
            </p>
          </div>
        </section>

        <section className="space-y-6">
          <h2 className="text-lg font-medium text-ink">Dispatch Timeline</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { step: '01', title: 'Confirmation', desc: 'Order details sent to your email.' },
              { step: '02', title: 'Packing', desc: 'Quality check and dispatch in 1–2 days.' },
              { step: '03', title: 'Transit', desc: 'Tracking number shared via email.' },
              { step: '04', title: 'Open Parcel', desc: 'Inspect garment before paying.' },
            ].map((item) => (
              <div key={item.step} className="rounded-2xl border border-hairline bg-surface p-5 space-y-2.5">
                <span className="spec-label inline-flex rounded bg-cream px-2 py-0.5 text-burgundy">
                  {item.step}
                </span>
                <h3 className="text-sm font-medium text-ink">{item.title}</h3>
                <p className="text-xs text-ink-secondary leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-hairline bg-surface p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="text-xs text-ink-secondary space-y-1.5 max-w-xl">
            <p>
              Ensure your street address and phone number are complete at checkout — courier routes cannot be modified mid-transit.
            </p>
            <p>
              Dispatch desk:{' '}
              <a
                href={`mailto:${BRAND.contact.email}`}
                className="text-ink underline underline-offset-4 hover:text-burgundy"
              >
                {BRAND.contact.email}
              </a>
            </p>
          </div>
          <KineticButton href="/collections" variant="primary" size="sm">
            Shop Collection
          </KineticButton>
        </section>
      </div>
    </main>
  );
}
