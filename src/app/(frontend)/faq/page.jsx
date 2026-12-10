import Link from 'next/link';
import BRAND from '@/utils/brandConstants';
import SchemaScript from '@/components/seo/SchemaScript';
import AnswerCapsule from '@/components/seo/AnswerCapsule';
import FaqSection from '@/components/seo/FaqSection';
import KineticButton from '@/components/motion/KineticButton';
import { buildBreadcrumbSchema, buildGraph } from '@/lib/schema';

const FAQS = [
  {
    question: "What is Zammel's Open Parcel Before Payment policy?",
    answer:
      'You can open and inspect your parcel for fabric weight, stitching, and size before paying the cash-on-delivery courier. If anything is off, you can refuse it on the spot without charges.',
  },
  {
    question: 'How long does shipping take across Pakistan?',
    answer:
      'Orders ship within 1–2 business days. Standard delivery takes 3–5 business days (PKR 300, free above PKR 5,000), and Express delivery in Lahore, Karachi, and Islamabad takes 1–2 business days (PKR 500).',
  },
  {
    question: 'What is your return and exchange policy?',
    answer:
      'Unused items in original condition with tags and packaging attached can be returned or exchanged within 7 days of delivery. Return shipping for defective or incorrect items is covered by Zammel.',
  },
  {
    question: 'What payment methods do you accept?',
    answer:
      'We accept Cash on Delivery (with Open Parcel inspection), credit/debit cards, and bank transfers.',
  },
  {
    question: 'Do you ship outside Pakistan?',
    answer: 'Currently we ship nationwide within Pakistan only.',
  },
  {
    question: 'How do I choose the right hoodie size?',
    answer:
      'Check our Size Guide for chest, length, and sleeve measurements in inches (S through XXL). For a relaxed streetwear drape, we recommend your usual size or one size up.',
  },
  {
    question: 'How can I contact Zammel customer support?',
    answer: `Email ${BRAND.contact.email} or call ${BRAND.contact.phone} (${BRAND.contact.businessHours.weekdays}, ${BRAND.contact.businessHours.saturday}).`,
  },
];

export default function FAQPage() {
  const graph = buildGraph([
    buildBreadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'FAQ', path: '/faq' },
    ]),
  ]);

  return (
    <main className="min-h-screen bg-canvas text-ink">
      <SchemaScript graph={graph} />

      {/* Sage Editorial Header */}
      <section className="border-b border-hairline bg-sage/35">
        <div className="container max-w-5xl py-10 md:py-14">
          <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-2 text-xs text-ink-secondary">
            <Link href="/" className="hover:text-burgundy transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="font-medium text-burgundy">FAQ</span>
          </nav>

          <p className="spec-label text-burgundy mb-2">Support</p>
          <h1 className="text-3xl md:text-4xl font-medium tracking-[-0.02em] text-ink">
            Frequently Asked Questions
          </h1>
          <AnswerCapsule
            className="mt-3 max-w-2xl"
            text="Direct answers on Open Parcel cash on delivery, shipping fees across Pakistan, 7-day size exchanges, and fabric specifications."
          />
        </div>
      </section>

      <div className="container max-w-5xl py-12 md:py-16 space-y-10">
        <FaqSection items={FAQS} heading="All questions" className="border-t-0 pt-0" />

        <section className="rounded-2xl border border-burgundy/20 bg-cream/55 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-base font-medium text-burgundy">Still need assistance?</h2>
            <p className="text-xs text-ink-secondary">
              Email{' '}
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
          <KineticButton href="/contact" variant="primary" size="sm">
            Contact Studio
          </KineticButton>
        </section>
      </div>
    </main>
  );
}
