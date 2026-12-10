'use client';

import { useState, useMemo } from 'react';
import SafeImage, { ImageFallback } from '@/components/ui/SafeImage';
import Link from 'next/link';
import { ArrowUpRight, PackageCheck, Layers, RefreshCw } from 'lucide-react';
import { useGetProductsQuery } from '@/redux/api/Products';
import ProductGrid from '@/components/ProductGrid';
import { transformProductForFrontend } from '@/utils/productTransformers';
import SplitTextReveal from '@/components/motion/SplitTextReveal';
import KineticButton from '@/components/motion/KineticButton';
import RevealOnScroll from '@/components/motion/RevealOnScroll';
import AnswerCapsule from '@/components/seo/AnswerCapsule';

const MARQUEE_ITEMS = [
  'Open Parcel Delivery',
  'Check First, Then Pay',
  '320 GSM Brushed Fleece',
  '7-Day Size Exchanges',
  'Free Shipping Above PKR 5,000',
  'Nationwide COD Pakistan',
];

const PILLARS = [
  {
    index: '01',
    icon: PackageCheck,
    title: 'Open Parcel Inspection',
    body: 'Unseal and check fabric GSM weight, stitching, and fit at your doorstep before paying the cash-on-delivery rider.',
    href: '/shipping',
    action: 'Shipping policy',
  },
  {
    index: '02',
    icon: Layers,
    title: '320–350 GSM Brushed Fleece',
    body: 'Cut in relaxed streetwear proportions from dense 80/20 cotton-poly fleece tailored to keep structure wash after wash.',
    href: '/size-guide',
    action: 'Check size chart',
  },
  {
    index: '03',
    icon: RefreshCw,
    title: '7-Day Studio Exchanges',
    body: 'Wrong size or fit? Exchange unused pieces with tags attached within 7 days of delivery from our Lahore dispatch studio.',
    href: '/returns',
    action: 'Return & exchange',
  },
];

export default function HomeStorefront({
  initialProducts = [],
  initialTotal = 0,
  initialHasMore = false,
  initialCategories = [],
  faqSection = null,
}) {
  const transformedInitial = useMemo(
    () => initialProducts.map(transformProductForFrontend).filter(Boolean),
    [initialProducts]
  );

  const [filters, setFilters] = useState({
    category: 'all',
    minPrice: '',
    maxPrice: '',
    sortBy: 'featured',
  });
  const [pageCount, setPageCount] = useState(1);
  const [hasInteracted, setHasInteracted] = useState(false);

  const queryParams = {
    status: 'active',
    limit: pageCount * 20,
    page: 1,
    ...(filters.category !== 'all' && { category: filters.category }),
    ...(filters.minPrice && { minPrice: filters.minPrice }),
    ...(filters.maxPrice && { maxPrice: filters.maxPrice }),
    ...(filters.sortBy && { sortBy: filters.sortBy }),
  };

  const { data, isFetching, isError } = useGetProductsQuery(queryParams, {
    skip: !hasInteracted && transformedInitial.length > 0,
  });

  const allProducts = useMemo(() => {
    if (!hasInteracted && transformedInitial.length > 0) {
      return transformedInitial;
    }
    if (data?.data?.products) {
      return data.data.products.map(transformProductForFrontend).filter(Boolean);
    }
    return transformedInitial;
  }, [hasInteracted, transformedInitial, data]);

  const handleFiltersChange = (nextFilters) => {
    const isDefault =
      nextFilters.category === 'all' &&
      !nextFilters.minPrice &&
      !nextFilters.maxPrice &&
      nextFilters.sortBy === 'featured';

    if (!isDefault) {
      setHasInteracted(true);
    }
    setFilters(nextFilters);
    setPageCount(1);
  };

  const totalProducts = hasInteracted
    ? data?.data?.pagination?.totalItems ?? allProducts.length
    : initialTotal || allProducts.length;
  const hasMore = hasInteracted
    ? allProducts.length < totalProducts
    : initialHasMore;

  const handleLoadMore = () => {
    if (hasMore && !isFetching) {
      setHasInteracted(true);
      setPageCount((prev) => prev + 1);
    }
  };

  const formatPrice = (value) =>
    new Intl.NumberFormat('en-PK', {
      style: 'currency',
      currency: 'PKR',
      minimumFractionDigits: 0,
    }).format(Math.round(value));

  const heroLead = transformedInitial[0] || allProducts[0] || null;
  const heroSecondary = transformedInitial[1] || allProducts[1] || null;

  return (
    <main className="bg-canvas text-ink">
      {/* Editorial Sage + Burgundy Split Hero */}
      <section className="relative overflow-hidden border-b border-hairline bg-sage">
        {/* Diagonal Deep Burgundy Architectural Panel (Desktop / Tablet) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 hidden md:block md:w-[58%] lg:w-[54%] bg-burgundy"
          style={{ clipPath: 'polygon(26% 0, 100% 0, 100% 100%, 4% 100%)' }}
        >
          <div className="flex h-full items-center justify-end pr-8 lg:pr-14 select-none overflow-hidden">
            <span className="font-sans text-[110px] lg:text-[150px] font-semibold leading-none tracking-[-0.05em] text-cream/[0.08] uppercase -rotate-90 origin-center whitespace-nowrap">
              Zammel Lahore
            </span>
          </div>
        </div>

        <div className="container relative z-10 py-12 md:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Copy Column */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2.5 rounded-md bg-burgundy px-3.5 py-1.5 shadow-sm">
                <span className="h-1.5 w-1.5 rounded-full bg-cream" />
                <span className="spec-label text-cream">
                  350 GSM Fleece · Open Parcel COD
                </span>
              </div>

              <SplitTextReveal
                as="h1"
                text="Heavyweight fleece built to inspect before you pay"
                className="text-4xl sm:text-5xl lg:text-[58px] font-medium leading-[1.03] tracking-[-0.03em] text-burgundy max-w-xl"
              />

              <AnswerCapsule
                text="Shop heavyweight brushed cotton hoodies tailored in Lahore. Every cash-on-delivery parcel can be unsealed and verified at your doorstep before payment."
                className="text-base text-[#1c1b18] max-w-lg"
              />

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <KineticButton href="#catalog" variant="primary">
                  Shop Collection
                </KineticButton>
                <KineticButton href="/size-guide" variant="secondary" showArrow={false}>
                  Size Guide
                </KineticButton>
              </div>

              <div className="grid grid-cols-3 gap-4 border-t border-[#1a1917]/20 pt-6 max-w-lg">
                <div>
                  <p className="text-lg font-semibold tabular-nums text-burgundy">1–2 Days</p>
                  <p className="text-xs text-[#23221f] mt-0.5">Lahore express</p>
                </div>
                <div>
                  <p className="text-lg font-semibold tabular-nums text-burgundy">PKR 5,000+</p>
                  <p className="text-xs text-[#23221f] mt-0.5">Free shipping</p>
                </div>
                <div>
                  <p className="text-lg font-semibold tabular-nums text-burgundy">7 Days</p>
                  <p className="text-xs text-[#23221f] mt-0.5">Easy exchanges</p>
                </div>
              </div>
            </div>

            {/* Right Visual Stage (Framed in Warm Cream Beige over Deep Burgundy) */}
            <div className="lg:col-span-6">
              <div className="relative mx-auto max-w-[430px] lg:mr-0">
                {heroLead ? (
                  <>
                    <Link
                      href={`/products/${heroLead.slug || heroLead.id}`}
                      className="group block rounded-2xl border border-cream/60 bg-cream p-2.5 shadow-xl transition-transform duration-300 hover:-translate-y-0.5"
                    >
                      <div className="relative aspect-[4/5] rounded-xl bg-surface-muted overflow-hidden">
                        <SafeImage
                          src={heroLead.image}
                          alt={heroLead.title}
                          fill
                          priority
                          className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                          sizes="(max-width: 1024px) 90vw, 430px"
                        />
                        <span className="spec-label absolute top-3 left-3 rounded bg-burgundy px-2.5 py-1 text-cream">
                          Featured Piece
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-3 px-2 pt-3 pb-1">
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-ink truncate">
                            {heroLead.title}
                          </p>
                          <p className="text-xs font-semibold tabular-nums text-burgundy mt-0.5">
                            {formatPrice(heroLead.price)}
                          </p>
                        </div>
                        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-burgundy text-cream transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                          <ArrowUpRight className="w-4 h-4" strokeWidth={1.5} />
                        </span>
                      </div>
                    </Link>

                    {heroSecondary && (
                      <Link
                        href={`/products/${heroSecondary.slug || heroSecondary.id}`}
                        className="group hidden sm:block absolute -left-8 lg:-left-14 bottom-12 z-20 w-40 rounded-xl border border-hairline-strong bg-surface p-1.5 shadow-lg transition-transform duration-300 hover:-translate-y-1"
                      >
                        <div className="relative aspect-[4/5] rounded-lg bg-surface-muted overflow-hidden">
                          <SafeImage
                            src={heroSecondary.image}
                            alt={heroSecondary.title}
                            fill
                            className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                            sizes="160px"
                          />
                        </div>
                        <div className="px-1.5 pt-2 pb-1">
                          <p className="text-xs font-medium text-ink truncate">
                            {heroSecondary.title}
                          </p>
                          <p className="text-[11px] font-semibold tabular-nums text-burgundy mt-0.5">
                            {formatPrice(heroSecondary.price)}
                          </p>
                        </div>
                      </Link>
                    )}
                  </>
                ) : (
                  <div className="rounded-2xl border border-cream/60 bg-cream p-2.5 shadow-xl">
                    <div className="relative aspect-[4/5] rounded-xl bg-surface-muted overflow-hidden">
                      <ImageFallback alt="Zammel heavyweight fleece preview" fill />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Calm Marquee Strip (Deep Burgundy Band) */}
      <div className="bg-obsidian text-cream border-b border-cream/15 py-3.5">
        <div className="marquee-viewport">
          <div className="marquee-track flex items-center gap-10 pr-10">
            {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
              <div key={idx} className="flex items-center gap-10 whitespace-nowrap">
                <span className="spec-label text-cream/90">{item}</span>
                <span className="h-1 w-1 rounded-full bg-cream" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Storefront Catalog */}
      <div id="catalog">
        {isError ? (
          <div className="container py-16">
            <div className="rounded-xl border border-hairline bg-surface p-8 text-center text-sm text-ink-secondary">
              Unable to load products right now. Please try again shortly.
            </div>
          </div>
        ) : (
          <ProductGrid
            products={allProducts}
            filters={filters}
            onFiltersChange={handleFiltersChange}
            totalProducts={totalProducts}
            isLoading={isFetching}
            hasMore={hasMore}
            onLoadMore={handleLoadMore}
            isLoadMoreLoading={isFetching && pageCount > 1}
            initialCategories={initialCategories}
            layout="carousel"
          />
        )}
      </div>

      {/* Open Parcel & Craft Bento Band */}
      <section className="border-t border-hairline bg-surface">
        <div className="container py-16 md:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
            {/* Deep Burgundy Manifesto Column */}
            <RevealOnScroll className="lg:col-span-5 flex">
              <div className="flex w-full flex-col justify-between gap-8 rounded-2xl bg-obsidian text-cream p-7 sm:p-9 border border-cream/15">
                <div className="space-y-4">
                  <span className="spec-label inline-flex items-center gap-2 text-cream/80">
                    <span className="h-1.5 w-1.5 rounded-full bg-cream" />
                    Standard of Dispatch
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-medium tracking-[-0.02em] leading-[1.15] text-surface">
                    Built around trust at your doorstep
                  </h2>
                  <p className="text-sm leading-relaxed text-cream/85 max-w-md">
                    No blind cash-on-delivery surprises. Inspect the fleece density and seams in hand first, then complete payment.
                  </p>
                </div>

                <div className="space-y-5 border-t border-cream/15 pt-6">
                  <div className="grid grid-cols-2 gap-4 text-xs">
                    <div>
                      <p className="spec-label text-cream/65">Dispatch Hub</p>
                      <p className="mt-1 font-medium text-surface">Lahore, Pakistan</p>
                    </div>
                    <div>
                      <p className="spec-label text-cream/65">Fleece Spec</p>
                      <p className="mt-1 font-medium text-surface tabular-nums">320–350 GSM</p>
                    </div>
                  </div>
                  <KineticButton href="/about" variant="inverse" size="md">
                    Read our story
                  </KineticButton>
                </div>
              </div>
            </RevealOnScroll>

            {/* Right Interactive Standard Rows */}
            <div className="lg:col-span-7 flex flex-col justify-between gap-4">
              {PILLARS.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <Link
                    key={pillar.index}
                    href={pillar.href}
                    className="group flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-hairline bg-canvas p-6 transition-colors hover:border-burgundy/35 hover:bg-surface-muted/45"
                  >
                    <div className="flex items-start gap-4">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cream text-burgundy">
                        <Icon className="w-[18px] h-[18px]" strokeWidth={1.6} />
                      </span>
                      <div>
                        <div className="flex items-center gap-2.5">
                          <span className="spec-label text-burgundy">{pillar.index}</span>
                          <h3 className="text-base sm:text-lg font-medium text-ink group-hover:text-burgundy transition-colors">
                            {pillar.title}
                          </h3>
                        </div>
                        <p className="mt-1 text-sm leading-relaxed text-ink-secondary">
                          {pillar.body}
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-burgundy shrink-0 sm:pl-4">
                      <span>{pillar.action}</span>
                      <ArrowUpRight
                        className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        strokeWidth={1.6}
                      />
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* AEO Split FAQ Section */}
      {faqSection}
    </main>
  );
}
