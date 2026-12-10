import Link from 'next/link';
import { Package, AlertCircle } from 'lucide-react';
import BRAND from '@/utils/brandConstants';
import SchemaScript from '@/components/seo/SchemaScript';
import AnswerCapsule from '@/components/seo/AnswerCapsule';
import KineticButton from '@/components/motion/KineticButton';
import { buildBreadcrumbSchema, buildGraph } from '@/lib/schema';

export default function ReturnsPage() {
  const graph = buildGraph([
    buildBreadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'Returns & Exchanges', path: '/returns' },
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
            <span className="font-medium text-burgundy">Returns &amp; Exchanges</span>
          </nav>

          <p className="spec-label text-burgundy mb-2">7-Day Window</p>
          <h1 className="text-3xl md:text-4xl font-medium tracking-[-0.02em] text-ink">
            Returns &amp; Exchanges
          </h1>
          <AnswerCapsule
            className="mt-3 max-w-2xl"
            text="Unused garments with original tags and packaging can be returned or exchanged within 7 days of delivery. Open Parcel COD lets you verify quality before paying."
          />
        </div>
      </section>

      <div className="container max-w-5xl py-12 md:py-16 space-y-12">
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-2xl border border-hairline bg-surface p-6 space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-cream text-burgundy">
                <Package className="w-4 h-4" strokeWidth={1.6} />
              </span>
              <h2 className="text-base font-medium text-ink">Eligible for Return</h2>
            </div>
            <ul className="space-y-1.5 text-xs text-ink-secondary pl-1">
              <li>Unworn, unwashed, and in original condition</li>
              <li>Original hang tags and packaging intact</li>
              <li>Free of stains, fragrances, or alterations</li>
              <li>Requested within 7 days of delivery</li>
            </ul>
          </div>

          <div className="rounded-2xl border border-hairline bg-surface p-6 space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface-muted text-ink-muted">
                <AlertCircle className="w-4 h-4" strokeWidth={1.6} />
              </span>
              <h2 className="text-base font-medium text-ink">Not Eligible</h2>
            </div>
            <ul className="space-y-1.5 text-xs text-ink-secondary pl-1">
              <li>Worn or washed garments</li>
              <li>Items missing original tags or packaging</li>
              <li>Garments damaged after delivery</li>
              <li>Requests made after the 7-day window</li>
            </ul>
          </div>
        </section>

        <section className="space-y-6">
          <h2 className="text-lg font-medium text-ink">How Returns &amp; Exchanges Work</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { step: '01', title: 'Reach Out', desc: `Email ${BRAND.contact.email} with your order number.` },
              { step: '02', title: 'Approval', desc: 'Return instructions shared within 24 hours.' },
              { step: '03', title: 'Send Back', desc: 'Pack with tags; defective items get prepaid labels.' },
              { step: '04', title: 'Resolution', desc: 'Exchange dispatched or refund in 5–7 business days.' },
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

        <section className="rounded-2xl border border-burgundy/20 bg-cream/55 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="text-xs text-ink-secondary space-y-1">
            <p className="font-medium text-burgundy text-base">Need a size swap?</p>
            <p>
              Contact{' '}
              <a
                href={`mailto:${BRAND.contact.email}`}
                className="text-ink underline underline-offset-4 hover:text-burgundy"
              >
                {BRAND.contact.email}
              </a>{' '}
              or call{' '}
              <a
                href={`tel:${BRAND.contact.phone}`}
                className="tabular-nums text-ink underline underline-offset-4 hover:text-burgundy"
              >
                {BRAND.contact.phone}
              </a>
              .
            </p>
          </div>
          <KineticButton href="/size-guide" variant="primary" size="sm">
            Check Size Guide
          </KineticButton>
        </section>
      </div>
    </main>
  );
}
