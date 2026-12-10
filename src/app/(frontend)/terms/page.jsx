import Link from 'next/link';
import BRAND from '@/utils/brandConstants';

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-canvas text-ink">
      <section className="border-b border-hairline bg-sage/35">
        <div className="container max-w-4xl py-10 md:py-14">
          <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-2 text-xs text-ink-secondary">
            <Link href="/" className="hover:text-burgundy transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="font-medium text-burgundy">Terms of Service</span>
          </nav>

          <p className="spec-label text-burgundy mb-2">Legal</p>
          <h1 className="text-3xl md:text-4xl font-medium tracking-[-0.02em] text-ink">
            Terms of Service
          </h1>
          <p className="mt-2 text-xs text-ink-secondary">
            Governing orders placed with {BRAND.name} in Pakistan
          </p>
        </div>
      </section>

      <div className="container max-w-4xl py-12 md:py-16">
        <div className="rounded-2xl border border-hairline bg-surface p-6 sm:p-8 divide-y divide-hairline text-sm leading-relaxed text-ink-secondary">
          <section className="pb-6 space-y-2">
            <h2 className="text-base font-medium text-ink">Orders &amp; Pricing</h2>
            <p>
              All prices are displayed in Pakistani Rupees (PKR). Orders remain subject to stock
              availability and confirmation. We reserve the right to update product pricing or
              specifications without prior notice.
            </p>
          </section>

          <section className="py-6 space-y-2">
            <h2 className="text-base font-medium text-ink">Open Parcel Delivery &amp; Payment</h2>
            <p>
              Cash-on-delivery orders include Open Parcel inspection so you may verify the garment
              before payment. We also accept supported cards and bank transfers.
            </p>
          </section>

          <section className="py-6 space-y-2">
            <h2 className="text-base font-medium text-ink">Shipping &amp; Returns</h2>
            <p>
              Delivery timelines (1–2 business days Lahore express; 3–5 business days nationwide)
              are estimates. Unused items with original tags may be returned or exchanged within 7
              days of delivery per our Returns policy.
            </p>
          </section>

          <section className="pt-6 space-y-2">
            <h2 className="text-base font-medium text-ink">Governing Law &amp; Contact</h2>
            <p>
              These terms are governed by the laws of Pakistan. Questions can be sent to{' '}
              <a
                href={`mailto:${BRAND.contact.email}`}
                className="text-burgundy underline underline-offset-4 hover:text-obsidian-surface"
              >
                {BRAND.contact.email}
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
