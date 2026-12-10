import Link from 'next/link';
import { Check, PackageCheck, Layers, RefreshCw, Truck } from 'lucide-react';
import BRAND from '@/utils/brandConstants';
import SchemaScript from '@/components/seo/SchemaScript';
import AnswerCapsule from '@/components/seo/AnswerCapsule';
import KineticButton from '@/components/motion/KineticButton';
import { buildBreadcrumbSchema, buildGraph } from '@/lib/schema';

const COMMITMENTS = [
  {
    icon: PackageCheck,
    title: 'Open Parcel Inspection',
    detail: 'Verify fabric weight, stitching, and fit at your doorstep before paying cash on delivery.',
  },
  {
    icon: Layers,
    title: '320–350 GSM Brushed Fleece',
    detail: 'Dense 80% combed cotton and 20% polyester milled for structured drape and warmth.',
  },
  {
    icon: RefreshCw,
    title: '7-Day Easy Exchanges',
    detail: 'Unused items with original tags attached can be exchanged or returned within 7 days.',
  },
  {
    icon: Truck,
    title: 'Nationwide Dispatch',
    detail: '1–2 business days in Lahore (PKR 500 express) and 3–5 business days across Pakistan.',
  },
];

export default function AboutPage() {
  const graph = buildGraph([
    buildBreadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'About', path: '/about' },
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
            <span className="font-medium text-burgundy">About</span>
          </nav>

          <p className="spec-label text-burgundy mb-2">Studio · Lahore</p>
          <h1 className="text-3xl md:text-4xl font-medium tracking-[-0.02em] text-ink">
            About {BRAND.name}
          </h1>
          <AnswerCapsule
            className="mt-3 max-w-2xl"
            text="Zammel is a Lahore-based heavyweight fleece and streetwear label pioneering Open Parcel Delivery across Pakistan so shoppers inspect every garment before paying."
          />
        </div>
      </section>

      <div className="container max-w-5xl py-12 md:py-16 space-y-12">
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 rounded-2xl bg-obsidian text-cream p-7 sm:p-8 space-y-5">
            <span className="spec-label text-cream/75">Our Promise</span>
            <h2 className="text-2xl font-medium text-surface leading-snug">
              Built so you never have to buy fabric sight unseen.
            </h2>
            <div className="grid grid-cols-2 gap-4 border-t border-cream/15 pt-5 text-xs">
              <div>
                <p className="spec-label text-cream/65">Base</p>
                <p className="mt-1 font-medium text-surface">Lahore, Pakistan</p>
              </div>
              <div>
                <p className="spec-label text-cream/65">Policy</p>
                <p className="mt-1 font-medium text-surface">Check First, Then Pay</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-hairline bg-surface p-7 sm:p-8 space-y-4 text-sm leading-relaxed text-ink-secondary">
            <p className="spec-label text-burgundy">The Idea</p>
            <p className="text-base text-ink font-medium leading-relaxed">
              Online apparel in Pakistan too often asks customers to pay blind and hope the cloth matches the listing.
            </p>
            <p>
              {BRAND.name} started in Lahore with a direct rule: let the buyer open the parcel and inspect fabric density, fleece brushing, and seam alignment at their doorstep before handing over cash on delivery.
            </p>
            <p>
              Every garment begins with dense 320–350 GSM fleece, reinforced ribbed cuffs, and relaxed everyday silhouettes. If the hand-feel or sizing does not convince you on arrival, you can refuse it on the spot.
            </p>
          </div>
        </section>

        <section>
          <p className="spec-label text-burgundy mb-5">Studio Standards</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {COMMITMENTS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-hairline bg-surface p-6 space-y-2.5"
                >
                  <div className="flex items-center gap-3 text-ink font-medium text-sm">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-cream text-burgundy">
                      <Icon className="w-4 h-4" strokeWidth={1.6} />
                    </span>
                    <span>{item.title}</span>
                  </div>
                  <p className="text-xs leading-relaxed text-ink-secondary pl-12">
                    {item.detail}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        <section className="rounded-2xl border border-burgundy/20 bg-cream/55 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-lg font-medium text-burgundy">Ready to inspect our fleece firsthand?</h2>
            <p className="text-xs text-ink-secondary">
              Explore live drops or contact our Valencia Town, Lahore studio team.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <KineticButton href="/collections" variant="primary" size="sm">
              Browse Collections
            </KineticButton>
            <KineticButton href="/contact" variant="outline" size="sm" showArrow={false}>
              Contact Studio
            </KineticButton>
          </div>
        </section>
      </div>
    </main>
  );
}
