'use client';

import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import Link from 'next/link';
import {
  SlidersHorizontal,
  X,
  Loader2,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import ProductCard from './ProductCard';
import { ProductGridSkeleton } from '@/components/ui/Skeletons';
import { useGetCategoriesQuery } from '@/redux/api/Categories';
import useDebounce from '@/hooks/useDebounce';
import KineticButton from '@/components/motion/KineticButton';
import CustomSelect from '@/components/ui/CustomSelect';

const PRICE_PRESETS = [
  { label: 'All prices', min: '', max: '' },
  { label: 'Under PKR 2,500', min: '', max: '2500' },
  { label: 'PKR 2,500 – 4,000', min: '2500', max: '4000' },
  { label: 'PKR 4,000+', min: '4000', max: '' },
];

export default function ProductGrid({
  canResetFilters = true,
  collectionName = 'Catalog',
  collectionDescription = 'Heavyweight fleece and structured everyday essentials with open-parcel inspection on delivery.',
  products = [],
  filters: initialFilters,
  onFiltersChange,
  totalProducts = 0,
  isLoading = false,
  hasMore = false,
  onLoadMore,
  isLoadMoreLoading = false,
  initialCategories = [],
  hideHeading = false,
  layout = 'grid',
}) {
  const [showFilters, setShowFilters] = useState(false);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const onFiltersChangeRef = useRef(onFiltersChange);
  const prevFiltersRef = useRef(null);
  const carouselRef = useRef(null);

  const initialFiltersMemo = useMemo(
    () => ({
      category: initialFilters?.category || 'all',
      minPrice: initialFilters?.minPrice || '',
      maxPrice: initialFilters?.maxPrice || '',
      sortBy: initialFilters?.sortBy || 'featured',
    }),
    [
      initialFilters?.category,
      initialFilters?.minPrice,
      initialFilters?.maxPrice,
      initialFilters?.sortBy,
    ]
  );

  const [localFilters, setLocalFilters] = useState(initialFiltersMemo);
  const prevInitialFiltersRef = useRef(initialFiltersMemo);

  useEffect(() => {
    onFiltersChangeRef.current = onFiltersChange;
  }, [onFiltersChange]);

  useEffect(() => {
    const prevInitial = prevInitialFiltersRef.current;
    const filtersChanged =
      initialFiltersMemo.category !== prevInitial.category ||
      initialFiltersMemo.minPrice !== prevInitial.minPrice ||
      initialFiltersMemo.maxPrice !== prevInitial.maxPrice ||
      initialFiltersMemo.sortBy !== prevInitial.sortBy;

    if (filtersChanged) {
      prevInitialFiltersRef.current = initialFiltersMemo;
      setLocalFilters(initialFiltersMemo);
    }
  }, [initialFiltersMemo]);

  const debouncedMinPrice = useDebounce(localFilters.minPrice, 450);
  const debouncedMaxPrice = useDebounce(localFilters.maxPrice, 450);

  useEffect(() => {
    const effectiveCategory = canResetFilters
      ? localFilters.category
      : initialFilters?.category || 'all';

    const newFilters = {
      ...localFilters,
      category: effectiveCategory,
      minPrice: debouncedMinPrice,
      maxPrice: debouncedMaxPrice,
    };

    const filtersString = JSON.stringify(newFilters);
    const prevFiltersString = prevFiltersRef.current
      ? JSON.stringify(prevFiltersRef.current)
      : null;

    if (filtersString !== prevFiltersString && onFiltersChangeRef.current) {
      prevFiltersRef.current = newFilters;
      onFiltersChangeRef.current(newFilters);
    }
  }, [
    localFilters,
    debouncedMinPrice,
    debouncedMaxPrice,
    canResetFilters,
    initialFilters?.category,
  ]);

  const updateScrollButtons = useCallback(() => {
    const el = carouselRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    setCanScrollLeft(el.scrollLeft > 8);
    setCanScrollRight(maxScroll - el.scrollLeft > 8);
  }, []);

  useEffect(() => {
    if (layout !== 'carousel') return undefined;
    const frame = requestAnimationFrame(updateScrollButtons);
    window.addEventListener('resize', updateScrollButtons);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', updateScrollButtons);
    };
  }, [layout, products.length, updateScrollButtons]);

  const scrollCarousel = (direction) => {
    const el = carouselRef.current;
    if (!el) return;
    const distance = Math.max(280, Math.round(el.clientWidth * 0.78)) * direction;
    el.scrollBy({ left: distance, behavior: 'smooth' });
  };

  const { data: categoriesData } = useGetCategoriesQuery(
    { status: 'active', limit: 100 },
    { skip: initialCategories.length > 0 }
  );
  const categories =
    initialCategories.length > 0
      ? initialCategories
      : categoriesData?.data?.categories || categoriesData?.data || [];

  const sortOptions = [
    { value: 'featured', label: 'Featured' },
    { value: 'created-descending', label: 'Newest' },
    { value: 'price-ascending', label: 'Price: Low to high' },
    { value: 'price-descending', label: 'Price: High to low' },
    { value: 'title-ascending', label: 'Title: A–Z' },
    { value: 'title-descending', label: 'Title: Z–A' },
  ];

  const handleFilterReset = () => {
    if (!canResetFilters) return;
    const reset = {
      category: 'all',
      minPrice: '',
      maxPrice: '',
      sortBy: 'featured',
    };
    setLocalFilters(reset);
    if (onFiltersChange) {
      onFiltersChange(reset);
    }
  };

  const activeCategoryChanged = canResetFilters ? localFilters.category !== 'all' : false;
  const activePriceChanged =
    localFilters.minPrice !== '' || localFilters.maxPrice !== '';
  const activeFilterCount = (activeCategoryChanged ? 1 : 0) + (activePriceChanged ? 1 : 0);

  return (
    <section className="py-12 md:py-16">
      <div className="container">
        {!hideHeading && (
          <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-end md:justify-between border-b border-hairline pb-5">
            <div>
              <p className="spec-label text-burgundy mb-1.5">Collection</p>
              <h1 className="text-3xl md:text-4xl font-medium text-ink">
                {collectionName}
              </h1>
              {collectionDescription && (
                <p className="mt-1.5 max-w-2xl text-sm text-ink-secondary">
                  {collectionDescription}
                </p>
              )}
            </div>
            <div className="flex items-center gap-4 shrink-0">
              <p className="spec-label text-ink-muted tabular-nums">
                {products.length} of {totalProducts} pieces
              </p>
              {layout === 'carousel' && (
                <Link
                  href="/collections"
                  className="inline-flex items-center gap-1 text-xs font-medium text-burgundy underline underline-offset-4 hover:text-obsidian-surface whitespace-nowrap"
                >
                  <span>View all</span>
                  <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                </Link>
              )}
            </div>
          </div>
        )}

        {/* Editorial Filter & Sort Toolbar */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            {canResetFilters && categories.length > 0 && (
              <div className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-hairline bg-surface p-1">
                <button
                  type="button"
                  onClick={() =>
                    setLocalFilters((prev) => ({ ...prev, category: 'all' }))
                  }
                  className={`h-8 rounded-md px-3 text-xs font-medium transition-colors ${
                    localFilters.category === 'all'
                      ? 'bg-obsidian text-cream'
                      : 'text-ink-secondary hover:bg-surface-muted hover:text-ink'
                  }`}
                >
                  All
                </button>
                {categories.map((cat) => {
                  const catId = cat._id || cat.id;
                  const active = localFilters.category === catId;
                  return (
                    <button
                      key={catId}
                      type="button"
                      onClick={() =>
                        setLocalFilters((prev) => ({ ...prev, category: catId }))
                      }
                      className={`h-8 rounded-md px-3 text-xs font-medium transition-colors ${
                        active
                          ? 'bg-obsidian text-cream'
                          : 'text-ink-secondary hover:bg-surface-muted hover:text-ink'
                      }`}
                    >
                      {cat.name}
                    </button>
                  );
                })}
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowFilters((prev) => !prev)}
              aria-expanded={showFilters}
              className={`inline-flex h-10 items-center gap-2 rounded-lg border px-3.5 text-xs font-medium transition-colors ${
                showFilters || activePriceChanged
                  ? 'border-obsidian bg-obsidian text-cream'
                  : 'border-hairline-strong bg-surface text-ink hover:bg-surface-muted'
              }`}
            >
              {showFilters ? (
                <X className="h-3.5 w-3.5" strokeWidth={1.5} />
              ) : (
                <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.5} />
              )}
              <span>Price Filter</span>
              {activePriceChanged && (
                <span className="h-1.5 w-1.5 rounded-full bg-cream" />
              )}
            </button>

            {activeFilterCount > 0 && canResetFilters && (
              <button
                type="button"
                onClick={handleFilterReset}
                className="px-2 py-1 text-xs font-medium text-burgundy underline underline-offset-4 hover:text-obsidian-surface"
              >
                Reset
              </button>
            )}
          </div>

          <div className="flex items-center gap-2.5 ml-auto">
            {isLoading && <Loader2 className="h-4 w-4 animate-spin text-ink-muted" />}
            <label htmlFor="sortBy" className="text-xs font-medium text-ink-muted">
              Sort
            </label>
            <CustomSelect
              id="sortBy"
              align="right"
              searchable={false}
              className="w-44"
              buttonClassName="border-hairline-strong text-xs font-medium"
              value={localFilters.sortBy}
              options={sortOptions}
              onChange={(e) =>
                setLocalFilters((prev) => ({ ...prev, sortBy: e.target.value }))
              }
            />
          </div>
        </div>

        {/* Animated Collapsible Price Filter Bar */}
        <AnimatePresence initial={false}>
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <div className="mb-7 rounded-xl border border-hairline bg-surface p-4 sm:p-5">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-medium text-ink-secondary mr-1">
                      Quick range:
                    </span>
                    {PRICE_PRESETS.map((preset) => {
                      const active =
                        localFilters.minPrice === preset.min &&
                        localFilters.maxPrice === preset.max;
                      return (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() =>
                            setLocalFilters((prev) => ({
                              ...prev,
                              minPrice: preset.min,
                              maxPrice: preset.max,
                            }))
                          }
                          className={`h-8 rounded-md px-3 text-xs font-medium transition-colors ${
                            active
                              ? 'bg-cream text-burgundy border border-burgundy/30'
                              : 'bg-canvas border border-hairline text-ink-secondary hover:text-ink'
                          }`}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <div className="relative flex items-center">
                      <span className="pointer-events-none absolute left-3 text-[11px] font-mono text-ink-muted">
                        PKR
                      </span>
                      <input
                        id="minPrice"
                        type="number"
                        placeholder="Min"
                        aria-label="Minimum price"
                        value={localFilters.minPrice}
                        onChange={(e) =>
                          setLocalFilters((prev) => ({ ...prev, minPrice: e.target.value }))
                        }
                        className="h-9 w-28 sm:w-32 rounded-lg border border-hairline-strong bg-canvas pl-11 pr-2.5 text-xs tabular-nums text-ink focus:outline-none focus:border-burgundy"
                      />
                    </div>
                    <span className="text-xs text-ink-muted">to</span>
                    <div className="relative flex items-center">
                      <span className="pointer-events-none absolute left-3 text-[11px] font-mono text-ink-muted">
                        PKR
                      </span>
                      <input
                        id="maxPrice"
                        type="number"
                        placeholder="Max"
                        aria-label="Maximum price"
                        value={localFilters.maxPrice}
                        onChange={(e) =>
                          setLocalFilters((prev) => ({ ...prev, maxPrice: e.target.value }))
                        }
                        className="h-9 w-28 sm:w-32 rounded-lg border border-hairline-strong bg-canvas pl-11 pr-2.5 text-xs tabular-nums text-ink focus:outline-none focus:border-burgundy"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Catalog Display: Horizontal Snap Rail (Home) vs Grid (/collections) */}
        {isLoading && products.length === 0 ? (
          <ProductGridSkeleton count={4} />
        ) : products.length === 0 ? (
          <div className="rounded-xl border border-hairline bg-surface py-16 text-center">
            <p className="text-base text-ink-secondary">
              No pieces match these filters.
            </p>
            {activeFilterCount > 0 && canResetFilters && (
              <button
                type="button"
                onClick={handleFilterReset}
                className="mt-4 text-sm font-medium text-burgundy underline underline-offset-4 hover:text-obsidian-surface"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : layout === 'carousel' ? (
          <div className="relative">
            <div
              ref={carouselRef}
              onScroll={updateScrollButtons}
              className="flex gap-5 overflow-x-auto scroll-smooth snap-x snap-mandatory no-scrollbar pb-2"
            >
              {products.map((product) => (
                <div
                  key={product.id}
                  className="w-[min(285px,calc(100vw-3.5rem))] sm:w-[290px] lg:w-[calc((100%-60px)/4)] shrink-0 snap-start"
                >
                  <ProductCard product={product} />
                </div>
              ))}
            </div>

            {canScrollLeft && (
              <button
                type="button"
                onClick={() => scrollCarousel(-1)}
                aria-label="Previous products"
                className="hidden md:flex absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1/2 z-20 h-11 w-11 items-center justify-center rounded-full border border-hairline-strong bg-surface text-burgundy shadow-md transition-colors hover:bg-obsidian hover:text-cream"
              >
                <ChevronLeft className="w-5 h-5" strokeWidth={1.75} />
              </button>
            )}

            {canScrollRight && (
              <button
                type="button"
                onClick={() => scrollCarousel(1)}
                aria-label="Next products"
                className="hidden md:flex absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 z-20 h-11 w-11 items-center justify-center rounded-full border border-hairline-strong bg-surface text-burgundy shadow-md transition-colors hover:bg-obsidian hover:text-cream"
              >
                <ChevronRight className="w-5 h-5" strokeWidth={1.75} />
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

        {hasMore && (
          <div className="mt-10 text-center">
            <KineticButton
              type="button"
              onClick={onLoadMore}
              disabled={isLoadMoreLoading}
              variant="secondary"
              size="md"
            >
              {isLoadMoreLoading ? 'Loading pieces...' : 'Load More Pieces'}
            </KineticButton>
          </div>
        )}
      </div>
    </section>
  );
}
