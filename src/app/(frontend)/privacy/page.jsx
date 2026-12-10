import Link from 'next/link';
import BRAND from '@/utils/brandConstants';

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-canvas text-ink">
      <section className="border-b border-hairline bg-sage/35">
        <div className="container max-w-4xl py-10 md:py-14">
          <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-2 text-xs text-ink-secondary">
            <Link href="/" className="hover:text-burgundy transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="font-medium text-burgundy">Privacy Policy</span>
          </nav>

          <p className="spec-label text-burgundy mb-2">Legal</p>
          <h1 className="text-3xl md:text-4xl font-medium tracking-[-0.02em] text-ink">
            Privacy Policy
          </h1>
          <p className="mt-2 text-xs text-ink-secondary">
            Effective for {BRAND.name} ({BRAND.social.website})
          </p>
        </div>
      </section>

      <div className="container max-w-4xl py-12 md:py-16">
        <div className="rounded-2xl border border-hairline bg-surface p-6 sm:p-8 divide-y divide-hairline text-sm leading-relaxed text-ink-secondary">
          <section className="pb-6 space-y-2">
            <h2 className="text-base font-medium text-ink">Information We Collect</h2>
            <p>
              We collect contact, shipping, and order details you submit at checkout or account
              registration (name, email, phone number, delivery address, and order history), as well
              as standard browser and session metadata needed to operate the storefront.
            </p>
          </section>

          <section className="py-6 space-y-2">
            <h2 className="text-base font-medium text-ink">How We Use Information</h2>
            <p>
              Your information is used to process orders, coordinate Open Parcel deliveries across
              Pakistan, send tracking updates, answer support requests, and share product updates if
              you subscribe to our newsletter.
            </p>
          </section>

          <section className="py-6 space-y-2">
            <h2 className="text-base font-medium text-ink">Sharing &amp; Security</h2>
            <p>
              We do not sell personal data. Necessary delivery information is shared only with
              courier and payment partners fulfilling your order, or when required by law.
            </p>
          </section>

          <section className="pt-6 space-y-2">
            <h2 className="text-base font-medium text-ink">Your Rights &amp; Contact</h2>
            <p>
              To access, correct, or remove your account data, email{' '}
              <a
                href={`mailto:${BRAND.contact.email}`}
                className="text-burgundy underline underline-offset-4 hover:text-obsidian-surface"
              >
                {BRAND.contact.email}
              </a>{' '}
              or call{' '}
              <a
                href={`tel:${BRAND.contact.phone}`}
                className="tabular-nums text-burgundy underline underline-offset-4 hover:text-obsidian-surface"
              >
                {BRAND.contact.phone}
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
