'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { useGetProductsQuery } from '@/redux/api/Products';
import ProductGrid from '@/components/ProductGrid';
import KineticButton from '@/components/motion/KineticButton';
import { transformProductForFrontend } from '@/utils/productTransformers';

export default function CollectionDetailClient({
  category,
  initialProducts = [],
  initialTotal = 0,
  initialHasMore = false,
}) {
  const categoryId = category?._id || category?.id || '';

  const transformedInitial = useMemo(
    () => initialProducts.map(transformProductForFrontend).filter(Boolean),
    [initialProducts]
  );

  const [filters, setFilters] = useState({
    category: categoryId,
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
    ...(categoryId && { category: categoryId }),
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
      !nextFilters.minPrice &&
      !nextFilters.maxPrice &&
      nextFilters.sortBy === 'featured';
    if (!isDefault) setHasInteracted(true);
    setFilters({ ...nextFilters, category: categoryId });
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

  if (!category) {
    return (
      <main className="min-h-screen bg-canvas py-16">
        <div className="container text-center space-y-4">
          <h1 className="text-2xl font-medium text-ink">Collection Not Found</h1>
          <p className="text-sm text-ink-secondary">
            The collection you requested is unavailable.
          </p>
          <KineticButton href="/collections" variant="primary" size="md">
            Back to Collections
          </KineticButton>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-canvas text-ink">
      {/* Collection Header Band */}
      <section className="border-b border-hairline bg-sage/35">
        <div className="container py-10 md:py-12">
          <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-2 text-xs text-ink-secondary">
            <Link href="/" className="hover:text-burgundy transition-colors">
              Home
            </Link>
            <span>/</span>
            <Link href="/collections" className="hover:text-burgundy transition-colors">
              Collections
            </Link>
            <span>/</span>
            <span className="font-medium text-burgundy">{category.name}</span>
          </nav>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl space-y-2">
              <p className="spec-label text-burgundy">Collection</p>
              <h1 className="text-3xl md:text-4xl font-medium tracking-[-0.02em] text-ink">
                {category.name}
              </h1>
              <p className="text-sm text-ink-secondary leading-relaxed">
                {category.description ||
                  `Shop ${category.name} by Zammel with Open Parcel inspection across Pakistan.`}
              </p>
            </div>

            <div className="inline-flex items-center gap-4 rounded-xl border border-hairline bg-cream/70 px-4 py-2.5 shrink-0">
              <span className="spec-label text-ink-muted">Available</span>
              <span className="text-sm font-medium tabular-nums text-burgundy">
                {allProducts.length} of {totalProducts} pieces
              </span>
            </div>
          </div>
        </div>
      </section>

      {isError ? (
        <div className="container py-12">
          <div className="rounded-xl border border-hairline bg-surface p-8 text-center text-sm text-ink-secondary">
            Unable to load products right now. Please try again shortly.
          </div>
        </div>
      ) : (
        <ProductGrid
          canResetFilters={false}
          hideHeading={true}
          products={allProducts}
          filters={filters}
          onFiltersChange={handleFiltersChange}
          totalProducts={totalProducts}
          isLoading={isFetching}
          hasMore={hasMore}
          onLoadMore={handleLoadMore}
          isLoadMoreLoading={isFetching && pageCount > 1}
          layout="grid"
        />
      )}
    </main>
  );
}
