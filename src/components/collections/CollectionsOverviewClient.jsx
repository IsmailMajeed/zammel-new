'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import SafeImage from '@/components/ui/SafeImage';
import { ArrowUpRight } from 'lucide-react';
import { useGetProductsQuery } from '@/redux/api/Products';
import ProductGrid from '@/components/ProductGrid';
import KineticButton from '@/components/motion/KineticButton';
import AnswerCapsule from '@/components/seo/AnswerCapsule';
import { transformProductForFrontend } from '@/utils/productTransformers';

export default function CollectionsOverviewClient({
  categories = [],
  initialProducts = [],
  initialTotal = 0,
  initialHasMore = false,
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
    ...(filters.category && filters.category !== 'all' && { category: filters.category }),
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

  const fallbackLeadImage = transformedInitial[0]?.image || null;

  return (
    <main className="min-h-screen bg-canvas text-ink">
      {/* Editorial Sage Header Band */}
      <section className="border-b border-hairline bg-sage/35">
        <div className="container py-10 md:py-14">
          <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-2 text-xs text-ink-secondary">
            <Link href="/" className="hover:text-burgundy transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="font-medium text-burgundy">Collections</span>
          </nav>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-3">
              <p className="spec-label text-burgundy">Directory</p>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-medium tracking-[-0.02em] text-ink">
                All Collections
              </h1>
              <AnswerCapsule
                text="Explore active heavyweight fleece collections crafted in Lahore. Every order arrives ready for Open Parcel inspection before you pay."
                className="text-sm sm:text-base text-ink-secondary"
              />
            </div>

            <div className="flex items-center gap-6 rounded-xl border border-hairline bg-cream/70 px-5 py-3.5 shrink-0">
              <div>
                <p className="spec-label text-ink-muted">Collections</p>
                <p className="text-xl font-medium tabular-nums text-burgundy mt-0.5">
                  {String(categories.length).padStart(2, '0')}
                </p>
              </div>
              <div className="h-8 w-px bg-hairline-strong" />
              <div>
                <p className="spec-label text-ink-muted">Pieces Live</p>
                <p className="text-xl font-medium tabular-nums text-burgundy mt-0.5">
                  {String(initialTotal || allProducts.length).padStart(2, '0')}
                </p>
              </div>
              <div className="h-8 w-px bg-hairline-strong hidden sm:block" />
              <div className="hidden sm:block">
                <p className="spec-label text-ink-muted">Fabric Weight</p>
                <p className="text-sm font-medium tabular-nums text-ink mt-1">
                  320–350 GSM
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Collection Categories Directory */}
      <section className="border-b border-hairline bg-surface">
        <div className="container py-10 md:py-12">
          {categories.length === 0 ? (
            <div className="rounded-xl border border-hairline bg-canvas py-12 text-center text-sm text-ink-secondary">
              No collections available right now.
            </div>
          ) : categories.length === 1 ? (
            (() => {
              const single = categories[0];
              const singleSlug = single.slug || single._id;
              const singleCount = single.productCount ?? totalProducts;
              return (
                <div className="grid grid-cols-1 lg:grid-cols-12 rounded-2xl border border-hairline overflow-hidden bg-canvas">
                  <Link
                    href={`/collections/${singleSlug}`}
                    className="group relative lg:col-span-7 aspect-[4/3] lg:aspect-auto lg:min-h-[320px] bg-surface-muted overflow-hidden"
                  >
                    <SafeImage
                      src={single.image || fallbackLeadImage}
                      alt={single.name}
                      fill
                      priority
                      className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                      sizes="(max-width: 1024px) 100vw, 58vw"
                    />
                    <span className="spec-label absolute top-4 left-4 rounded bg-burgundy px-3 py-1 text-cream">
                      01 · Featured Category
                    </span>
                  </Link>

                  <div className="lg:col-span-5 bg-obsidian text-cream p-7 sm:p-9 flex flex-col justify-between gap-6">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-3">
                        <span className="spec-label text-cream/75">Active Collection</span>
                        <span className="spec-label rounded-md border border-cream/25 bg-obsidian-surface px-2.5 py-1 text-cream tabular-nums">
                          {singleCount} {singleCount === 1 ? 'Piece' : 'Pieces'}
                        </span>
                      </div>
                      <h2 className="text-2xl sm:text-3xl font-medium tracking-[-0.02em] text-surface">
                        {single.name}
                      </h2>
                      <p className="text-sm leading-relaxed text-cream/85">
                        {single.description ||
                          `Heavyweight brushed fleece ${single.name.toLowerCase()} engineered for structured streetwear drape and doorstep inspection across Pakistan.`}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-cream/15">
                      <KineticButton
                        href={`/collections/${singleSlug}`}
                        variant="inverse"
                        size="md"
                      >
                        Open {single.name}
                      </KineticButton>
                      <KineticButton
                        href="/size-guide"
                        variant="outline"
                        size="md"
                        showArrow={false}
                      >
                        Size Chart
                      </KineticButton>
                    </div>
                  </div>
                </div>
              );
            })()
          ) : (
            <div
              className={`grid grid-cols-1 gap-6 ${
                categories.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-2 lg:grid-cols-3'
              }`}
            >
              {categories.map((category, idx) => {
                const count = category.productCount ?? 0;
                return (
                  <Link
                    key={category._id || category.id}
                    href={`/collections/${category.slug || category._id}`}
                    className="group flex flex-col rounded-xl border border-hairline bg-canvas overflow-hidden transition-colors hover:border-burgundy/40"
                  >
                    <div className="relative aspect-[4/3] bg-surface-muted overflow-hidden">
                      <SafeImage
                        src={category.image}
                        alt={category.name}
                        fill
                        className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      />
                      <span className="spec-label absolute top-3 left-3 rounded bg-canvas/90 px-2.5 py-1 text-ink">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="spec-label absolute bottom-3 right-3 rounded bg-obsidian/90 px-2.5 py-1 text-cream tabular-nums">
                        {count} {count === 1 ? 'piece' : 'pieces'}
                      </span>
                    </div>

                    <div className="flex items-start justify-between gap-4 p-5 border-t border-hairline">
                      <div>
                        <h2 className="text-lg font-medium text-ink group-hover:text-burgundy transition-colors">
                          {category.name}
                        </h2>
                        {category.description && (
                          <p className="text-xs text-ink-secondary mt-1 line-clamp-2 leading-relaxed">
                            {category.description}
                          </p>
                        )}
                      </div>
                      <ArrowUpRight
                        className="w-4 h-4 text-ink-muted shrink-0 mt-1 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-burgundy"
                        strokeWidth={1.5}
                      />
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Full Filterable Pieces Catalog Grid */}
      <div id="all-pieces">
        {isError ? (
          <div className="container py-16">
            <div className="rounded-xl border border-hairline bg-surface p-8 text-center text-sm text-ink-secondary">
              Unable to load products right now. Please try again shortly.
            </div>
          </div>
        ) : (
          <ProductGrid
            collectionName="All Pieces"
            collectionDescription="Filter across sizes, fabric silhouettes, and PKR price ranges."
            products={allProducts}
            filters={filters}
            onFiltersChange={handleFiltersChange}
            totalProducts={totalProducts}
            isLoading={isFetching}
            hasMore={hasMore}
            onLoadMore={handleLoadMore}
            isLoadMoreLoading={isFetching && pageCount > 1}
            initialCategories={categories}
            layout="grid"
          />
        )}
      </div>
    </main>
  );
}
