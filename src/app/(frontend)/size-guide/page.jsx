import Link from 'next/link';
import { Ruler, Check, MessageCircle } from 'lucide-react';
import BRAND from '@/utils/brandConstants';
import SchemaScript from '@/components/seo/SchemaScript';
import AnswerCapsule from '@/components/seo/AnswerCapsule';
import KineticButton from '@/components/motion/KineticButton';
import { buildBreadcrumbSchema, buildGraph } from '@/lib/schema';

const SIZE_ROWS = [
  { size: 'S', chest: '36–38', length: '26–27', sleeve: '32–33', fit: 'Fitted standard' },
  { size: 'M', chest: '40–42', length: '27–28', sleeve: '33–34', fit: 'Everyday drape' },
  { size: 'L', chest: '44–46', length: '28–29', sleeve: '34–35', fit: 'Relaxed fit' },
  { size: 'XL', chest: '48–50', length: '29–30', sleeve: '35–36', fit: 'Boxy streetwear' },
  { size: 'XXL', chest: '52–54', length: '30–31', sleeve: '36–37', fit: 'Oversized cut' },
];

export default function SizeGuidePage() {
  const whatsappPhone = BRAND.social.whatsapp.replace(/[^0-9]/g, '');
  const whatsappUrl = `https://wa.me/${whatsappPhone}?text=${encodeURIComponent(
    'Hi Zammel, I need help picking the right hoodie size.'
  )}`;

  const graph = buildGraph([
    buildBreadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'Size Guide', path: '/size-guide' },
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
            <span className="font-medium text-burgundy">Size Guide</span>
          </nav>

          <p className="spec-label text-burgundy mb-2">Sizing · Inches</p>
          <h1 className="text-3xl md:text-4xl font-medium tracking-[-0.02em] text-ink">
            Size Guide
          </h1>
          <AnswerCapsule
            className="mt-3 max-w-2xl"
            text="Standard chest, garment length, and sleeve measurements for Zammel heavyweight hoodies in inches (S through XXL). Free size exchanges apply within 7 days."
          />
        </div>
      </section>

      <div className="container max-w-5xl py-12 md:py-16 space-y-12">
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-8">
            <div className="overflow-x-auto rounded-2xl border border-hairline bg-surface">
              <div className="px-6 py-4 border-b border-hairline flex items-center justify-between">
                <h2 className="text-base font-medium text-ink">Hoodie Measurements</h2>
                <span className="spec-label text-ink-muted">Tolerance +/- 0.5 in</span>
              </div>
              <table className="w-full text-sm text-left tabular-nums">
                <thead className="border-b border-hairline bg-surface-muted/70 text-xs">
                  <tr>
                    <th className="px-6 py-3.5 font-medium text-ink">Size</th>
                    <th className="px-6 py-3.5 font-medium text-ink">Chest (in)</th>
                    <th className="px-6 py-3.5 font-medium text-ink">Length (in)</th>
                    <th className="px-6 py-3.5 font-medium text-ink">Sleeve (in)</th>
                    <th className="px-6 py-3.5 font-medium text-ink hidden sm:table-cell">Drape</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-hairline">
                  {SIZE_ROWS.map((row) => (
                    <tr key={row.size} className="hover:bg-cream/25 transition-colors">
                      <td className="px-6 py-4 font-mono font-semibold text-burgundy">
                        {row.size}
                      </td>
                      <td className="px-6 py-4 text-ink-secondary">{row.chest}</td>
                      <td className="px-6 py-4 text-ink-secondary">{row.length}</td>
                      <td className="px-6 py-4 text-ink-secondary">{row.sleeve}</td>
                      <td className="px-6 py-4 text-xs text-ink-muted hidden sm:table-cell">
                        {row.fit}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <aside className="lg:col-span-4 rounded-2xl bg-obsidian text-cream p-7 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <p className="spec-label text-cream/75">Fit Recommendation</p>
              <h2 className="text-xl font-medium text-surface leading-snug">
                Choosing between two sizes?
              </h2>
              <ul className="space-y-3 text-xs leading-relaxed text-cream/85">
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-cream shrink-0 mt-0.5" strokeWidth={1.75} />
                  <span>Select your usual size for a clean structured everyday fit.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-cream shrink-0 mt-0.5" strokeWidth={1.75} />
                  <span>Size up once for an intentional dropped-shoulder streetwear drape.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-cream shrink-0 mt-0.5" strokeWidth={1.75} />
                  <span>Inspect at doorstep with Open Parcel COD, plus 7-day size exchanges.</span>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5 border-t border-cream/15 pt-5">
              <KineticButton
                href="/collections"
                variant="inverse"
                size="md"
                className="w-full"
              >
                Shop Hoodies
              </KineticButton>
            </div>
          </aside>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              title: 'Chest',
              text: 'Measure around the fullest part of your chest keeping the tape horizontal.',
            },
            {
              title: 'Length',
              text: 'Measure straight down from the shoulder seam to your preferred hip drop.',
            },
            {
              title: 'Sleeve',
              text: 'Measure from the center back of the neck across the shoulder down to the wrist.',
            },
          ].map((item) => (
            <div key={item.title} className="rounded-2xl border border-hairline bg-surface p-6 space-y-2.5">
              <div className="flex items-center gap-2.5 text-sm font-medium text-ink">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-cream text-burgundy">
                  <Ruler className="w-4 h-4" strokeWidth={1.5} />
                </span>
                <span>{item.title}</span>
              </div>
              <p className="text-xs leading-relaxed text-ink-secondary">{item.text}</p>
            </div>
          ))}
        </section>

        <section className="rounded-2xl border border-burgundy/20 bg-cream/55 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-medium text-burgundy">Need fit advice before ordering?</h2>
            <p className="text-xs text-ink-secondary mt-1">
              Share your height and weight with our Lahore studio team for an immediate size check.
            </p>
          </div>
          <KineticButton
            href={whatsappUrl}
            external
            variant="primary"
            size="sm"
            leftIcon={<MessageCircle className="w-4 h-4" strokeWidth={1.5} />}
          >
            Message on WhatsApp
          </KineticButton>
        </section>
      </div>
    </main>
  );
}
