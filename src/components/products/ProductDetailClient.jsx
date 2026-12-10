'use client';

import { useState, useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import SafeImage from '@/components/ui/SafeImage';
import Link from 'next/link';
import { useParams, usePathname } from 'next/navigation';
import {
  Heart,
  ShoppingBag,
  Minus,
  Plus,
  Truck,
  ShieldCheck,
  RotateCcw,
  MessageCircle,
  Ruler,
  Check,
} from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import { addToCart } from '@/redux/slices/Cart';
import { addToWishlist, removeFromWishlist } from '@/redux/slices/Wishlist';
import { useGetProductByIdQuery, useGetProductsQuery } from '@/redux/api/Products';
import { toast } from 'sonner';
import { BRAND } from '@/utils/brandConstants';
import {
  transformProductForDetail,
  getVariantByColorAndSize,
} from '@/utils/productTransformers';
import ProductGallery from '@/components/products/ProductGallery';
import KineticButton from '@/components/motion/KineticButton';
import { ProductDetailSkeleton } from '@/components/ui/Skeletons';

function formatProductDescription(raw = '') {
  const clean = String(raw || '').replace(/\s+/g, ' ').trim();
  if (!clean) return { summary: '', specs: [] };

  const pattern = /([A-Z][A-Za-z0-9\s&-]{2,28}):\s*([^:]+?)(?=(?:\s+[A-Z][A-Za-z0-9\s&-]{2,28}:)|$)/g;
  const specs = [];
  let firstMatchIndex = clean.length;
  let match;

  while ((match = pattern.exec(clean)) !== null) {
    if (match.index < firstMatchIndex) firstMatchIndex = match.index;
    const label = match[1].trim();
    const detail = match[2].trim().replace(/^[–—-]\s*/, '');
    if (label && detail) {
      specs.push({ label, detail });
    }
  }

  const summary =
    specs.length > 0 ? clean.slice(0, firstMatchIndex).trim() : clean;

  return { summary, specs: specs.slice(0, 5) };
}

const DEFAULT_PRODUCT_META = {
  fabric: 'Heavyweight fleece (80% cotton / 20% polyester)',
  weight: '320 GSM brushed interior',
  fit: 'Relaxed, true-to-size silhouette',
  care: [
    'Machine wash cold, inside out',
    'Use mild detergent and similar colours',
    'Do not bleach or tumble dry',
    'Steam or iron low from inside',
  ],
};

const SIZE_CHART_REFERENCE = {
  XS: { chest: '19"', length: '26"', sleeve: '23"' },
  S: { chest: '20"', length: '27"', sleeve: '24"' },
  M: { chest: '21"', length: '28"', sleeve: '24.5"' },
  L: { chest: '22"', length: '29"', sleeve: '25"' },
  XL: { chest: '23.5"', length: '30"', sleeve: '25.5"' },
  XXL: { chest: '25"', length: '31"', sleeve: '26"' },
  '3XL': { chest: '26.5"', length: '32"', sleeve: '26.5"' },
};

export default function ProductDetailClient({
  initialProduct = null,
  initialRelated = [],
  faqSection = null,
}) {
  const params = useParams();
  const pathname = usePathname();
  const productId = params?.id;

  const [chosenSize, setChosenSize] = useState('');
  const [chosenColor, setChosenColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [isSizeChartOpen, setIsSizeChartOpen] = useState(false);

  const dispatch = useDispatch();
  const { items: wishlistItems } = useSelector((state) => state.wishlist);
  const { items: cartItems } = useSelector((state) => state.cart);

  const {
    data: productData,
    isLoading,
    isError,
  } = useGetProductByIdQuery(productId, { skip: Boolean(initialProduct) });

  const { data: relatedProductsData } = useGetProductsQuery(
    { status: 'active', limit: 4, page: 1 },
    { skip: initialRelated.length > 0 }
  );

  const rawProduct = initialProduct || productData?.data || null;

  const product = useMemo(() => {
    if (!rawProduct) return null;
    return transformProductForDetail(rawProduct);
  }, [rawProduct]);

  const selectedColor = useMemo(() => {
    if (!product?.colors?.length) return '';
    return chosenColor && product.colors.includes(chosenColor)
      ? chosenColor
      : product.colors[0];
  }, [product, chosenColor]);

  const availableSizesForColor = useMemo(() => {
    if (!product?._fullData || !selectedColor) return product?.sizes || [];
    const colorVariants =
      product._fullData.variants?.filter(
        (v) => v.color?.toLowerCase() === selectedColor?.toLowerCase()
      ) || [];
    return [...new Set(colorVariants.map((v) => v.size).filter(Boolean))];
  }, [product, selectedColor]);

  const selectedSize =
    chosenSize && availableSizesForColor.includes(chosenSize)
      ? chosenSize
      : availableSizesForColor[0] || '';

  const isInWishlist = product
    ? wishlistItems.some((item) => item.id === product.id)
    : false;

  const currentVariant = useMemo(() => {
    if (!product?._fullData) return null;
    return getVariantByColorAndSize(product._fullData, selectedColor, selectedSize);
  }, [product, selectedColor, selectedSize]);

  const currentImages = useMemo(() => {
    if (currentVariant?.images?.length > 0) {
      return currentVariant.images;
    }
    return product?.images || [];
  }, [currentVariant, product]);

  const activeImageIndex =
    selectedImage < currentImages.length ? selectedImage : 0;

  const currentPrice = useMemo(() => {
    if (currentVariant) {
      const originalPrice = currentVariant.price || 0;
      const discount = currentVariant.discount || 0;
      return discount > 0
        ? Math.round(originalPrice * (1 - discount / 100))
        : Math.round(originalPrice);
    }
    return product?.price || 0;
  }, [currentVariant, product]);

  const currentCompareAtPrice = useMemo(() => {
    if (currentVariant && currentVariant.discount > 0) {
      return Math.round(currentVariant.price || 0);
    }
    return product?.compareAtPrice || null;
  }, [currentVariant, product]);

  const formatPrice = (value) =>
    new Intl.NumberFormat('en-PK', {
      style: 'currency',
      currency: 'PKR',
      minimumFractionDigits: 0,
    }).format(Math.round(value));

  const cartItemId = `${product?.id}-${selectedColor}-${selectedSize}`;
  const cartQuantity = product
    ? cartItems.find((item) => item.id === cartItemId)?.quantity || 0
    : 0;
  const availableStock = currentVariant
    ? (currentVariant.quantity || 0) - cartQuantity
    : 0;

  const fabricBlend = product?.fabric || DEFAULT_PRODUCT_META.fabric;
  const garmentWeight = product?.gsm
    ? `${product.gsm} GSM brushed fleece`
    : DEFAULT_PRODUCT_META.weight;
  const fitNote = product?.fit || DEFAULT_PRODUCT_META.fit;
  const careInstructionsList = useMemo(() => {
    if (
      Array.isArray(product?.careInstructions) &&
      product.careInstructions.length > 0
    ) {
      return product.careInstructions;
    }
    return DEFAULT_PRODUCT_META.care;
  }, [product]);

  const sizeChartRows = useMemo(() => {
    if (Array.isArray(product?.sizeChart) && product.sizeChart.length > 0) {
      return product.sizeChart
        .filter((row) => row?.size)
        .map((row) => ({
          size: row.size,
          metrics: {
            chest: row.chest ? `${row.chest}"` : '—',
            length: row.length ? `${row.length}"` : '—',
            sleeve: row.sleeve ? `${row.sleeve}"` : '—',
          },
        }));
    }

    const uniqueSizes = Array.from(new Set(product?.sizes || []));
    const sizesToUse =
      uniqueSizes.length > 0 ? uniqueSizes : Object.keys(SIZE_CHART_REFERENCE);
    return sizesToUse
      .map((size) => ({ size, metrics: SIZE_CHART_REFERENCE[size] }))
      .filter((row) => row.metrics);
  }, [product]);

  const handleAddToCart = () => {
    if (!product || !currentVariant) return;
    if (!selectedSize || !selectedColor) {
      toast.error('Please select size and color');
      return;
    }
    if (currentVariant.quantity <= 0) {
      toast.error('Out of stock');
      return;
    }
    if (availableStock <= 0 || quantity > availableStock) {
      toast.error('Insufficient stock', {
        description: `Only ${Math.max(0, availableStock)} item(s) available.`,
      });
      return;
    }

    dispatch(
      addToCart({
        id: cartItemId,
        productId: product.id,
        name: product.title,
        price: currentPrice,
        images: currentImages,
        brand: BRAND.name,
        size: selectedSize,
        color: selectedColor,
        quantity,
        maxQuantity: currentVariant.quantity,
        variant: currentVariant,
      })
    );
    toast.success('Added to bag', {
      description: `${product.title} (${selectedSize}, ${selectedColor})`,
    });
  };

  const handleWishlistToggle = () => {
    if (!product) return;
    if (isInWishlist) {
      dispatch(removeFromWishlist(product.id));
      toast('Removed from wishlist', { description: product.title });
    } else {
      dispatch(addToWishlist(product));
      toast.success('Saved to wishlist', { description: product.title });
    }
  };

  const handleQuantityChange = (nextQty) => {
    const maxQuantity = Math.min(availableStock, currentVariant?.quantity || 0);
    if (nextQty >= 1 && nextQty <= maxQuantity) {
      setQuantity(nextQty);
    } else if (nextQty > maxQuantity) {
      toast.error('Stock limit reached', {
        description: `Only ${availableStock} item(s) available.`,
      });
    }
  };

  const productPageUrl = `${BRAND.social.website.replace(/\/$/, '')}${pathname || ''}`;
  const whatsappMessage = encodeURIComponent(
    [
      "Hi, I'm interested in this Zammel piece.",
      product?.title ? `Product: ${product.title}` : '',
      productPageUrl,
      'Question about size, fabric, or delivery:',
    ]
      .filter(Boolean)
      .join('\n')
  );
  const whatsappPhone = BRAND.social.whatsapp.replace(/[^0-9]/g, '');
  const whatsappLink = `https://wa.me/${whatsappPhone}?text=${whatsappMessage}`;

  const { summary: descSummary, specs: descSpecs } = useMemo(
    () => formatProductDescription(product?.description),
    [product?.description]
  );

  if (!initialProduct && isLoading) {
    return <ProductDetailSkeleton />;
  }

  if ((!initialProduct && isError) || !product) {
    return (
      <main className="min-h-screen bg-canvas py-16">
        <div className="container text-center space-y-4">
          <h1 className="text-2xl font-medium text-ink">Piece Not Found</h1>
          <p className="text-sm text-ink-secondary">
            The garment you requested is unavailable or has been removed.
          </p>
          <KineticButton href="/collections" variant="primary" size="md">
            Back to Collections
          </KineticButton>
        </div>
      </main>
    );
  }

  const savingsAmount =
    currentCompareAtPrice && currentCompareAtPrice > currentPrice
      ? Math.round(currentCompareAtPrice - currentPrice)
      : 0;

  const relatedRaw =
    initialRelated.length > 0
      ? initialRelated
      : relatedProductsData?.data?.products || [];
  const relatedProducts = relatedRaw
    .map((p) => transformProductForDetail(p))
    .filter((p) => p && p.id !== product.id)
    .slice(0, 4);

  const badgeElement =
    currentVariant?.discount > 0 ? (
      <span className="badge-sale">-{Math.round(currentVariant.discount)}%</span>
    ) : product.badge === 'new' ? (
      <span className="badge-new">New</span>
    ) : null;

  return (
    <main className="min-h-screen bg-canvas text-ink">
      <div className="container py-8 md:py-12">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-8 flex items-center gap-2 text-xs text-ink-muted">
          <Link href="/" className="hover:text-burgundy transition-colors">
            Home
          </Link>
          <span>/</span>
          {rawProduct?.category?.name && (
            <>
              <Link
                href={`/collections/${rawProduct.category.slug || rawProduct.category._id}`}
                className="hover:text-burgundy transition-colors"
              >
                {rawProduct.category.name}
              </Link>
              <span>/</span>
            </>
          )}
          <span className="text-burgundy font-medium truncate">{product.title}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          {/* Gallery */}
          <div className="lg:col-span-7">
            <div className="lg:sticky lg:top-24">
              <ProductGallery
                images={currentImages}
                title={product.title}
                selectedIndex={activeImageIndex}
                onSelectIndex={setSelectedImage}
                badge={badgeElement}
              />
            </div>
          </div>

          {/* Product Buy Box & Specifications */}
          <div className="lg:col-span-5 space-y-6">
            <div className="border-b border-hairline pb-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="spec-label inline-flex items-center gap-2 rounded-md bg-cream px-2.5 py-1 text-burgundy">
                  <span className="h-1.5 w-1.5 rounded-full bg-burgundy" />
                  {garmentWeight} · Open Parcel COD
                </span>
                <span
                  className={`text-xs font-medium tabular-nums ${
                    availableStock > 0
                      ? 'text-emerald-800'
                      : 'text-red-700'
                  }`}
                >
                  {availableStock > 5
                    ? 'In stock · Dispatches 1–2 days'
                    : availableStock > 0
                      ? `Low stock · ${availableStock} left`
                      : 'Out of stock'}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-medium tracking-[-0.02em] leading-[1.15] text-ink">
                {product.title}
              </h1>

              <div className="flex flex-wrap items-center gap-3 tabular-nums">
                <span className="text-2xl font-semibold text-burgundy">
                  {formatPrice(currentPrice)}
                </span>
                {currentCompareAtPrice && currentCompareAtPrice > currentPrice && (
                  <>
                    <span className="text-base text-ink-muted line-through">
                      {formatPrice(currentCompareAtPrice)}
                    </span>
                    <span className="rounded-md bg-cream/85 px-2.5 py-0.5 text-xs font-medium text-burgundy">
                      Save {formatPrice(savingsAmount)} ({Math.round(currentVariant?.discount || 0)}% off)
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* Structured Product Description */}
            <div className="space-y-3">
              {descSummary && (
                <p className="text-sm leading-relaxed text-ink-secondary">
                  {descSummary}
                </p>
              )}
              {descSpecs.length > 0 && (
                <div className="rounded-xl border border-hairline bg-surface divide-y divide-hairline">
                  {descSpecs.map((item) => (
                    <div
                      key={item.label}
                      className="grid grid-cols-12 gap-2 px-4 py-2.5 text-xs"
                    >
                      <span className="col-span-4 font-medium text-ink">{item.label}</span>
                      <span className="col-span-8 text-ink-secondary leading-relaxed">
                        {item.detail}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Variant Selection Panel */}
            <div className="rounded-2xl border border-hairline bg-surface p-5 space-y-5">
              {/* Color Selector */}
              {product.colors && product.colors.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-ink-secondary mb-2.5">
                    Color — <span className="text-ink font-semibold">{selectedColor}</span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {product.colors.map((color, index) => {
                      const colorVariant = product._fullData?.variants?.find(
                        (v) => v.color?.toLowerCase() === color?.toLowerCase()
                      );
                      const colorVariants =
                        product._fullData?.variants?.filter(
                          (v) => v.color?.toLowerCase() === color?.toLowerCase()
                        ) || [];
                      const hasAvailableStock = colorVariants.some(
                        (v) => (v.quantity || 0) > 0
                      );
                      const colorCode = colorVariant?.colorCode;
                      const isSelected = selectedColor === color;

                      return (
                        <button
                          key={index}
                          type="button"
                          onClick={() => {
                            setChosenColor(color);
                            setSelectedImage(0);
                          }}
                          disabled={!hasAvailableStock}
                          className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors ${
                            isSelected
                              ? 'border-burgundy bg-cream/65 text-burgundy'
                              : 'border-hairline bg-canvas text-ink-secondary hover:border-hairline-strong'
                          } ${!hasAvailableStock ? 'opacity-40 cursor-not-allowed' : ''}`}
                        >
                          <span
                            className="h-3.5 w-3.5 rounded-full border border-hairline-strong"
                            style={{ backgroundColor: colorCode || '#141413' }}
                          />
                          <span>{color}</span>
                          {isSelected && <Check className="w-3.5 h-3.5 text-burgundy" strokeWidth={1.75} />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Size Selector */}
              {selectedColor && (
                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <p className="text-xs font-medium text-ink-secondary">
                      Size — <span className="text-ink font-mono font-semibold">{selectedSize}</span>
                    </p>
                    <button
                      type="button"
                      onClick={() => setIsSizeChartOpen((prev) => !prev)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-burgundy underline underline-offset-4 hover:text-obsidian-surface"
                    >
                      <Ruler className="w-3.5 h-3.5" strokeWidth={1.5} />
                      <span>{isSizeChartOpen ? 'Hide chart' : 'Size chart'}</span>
                    </button>
                  </div>

                  {availableSizesForColor.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {availableSizesForColor.map((size) => {
                        const sizeVariant = product._fullData?.variants?.find(
                          (v) =>
                            v.color?.toLowerCase() === selectedColor?.toLowerCase() &&
                            v.size === size
                        );
                        const hasStock = (sizeVariant?.quantity || 0) > 0;
                        const isSelected = selectedSize === size;

                        return (
                          <button
                            key={size}
                            type="button"
                            onClick={() => setChosenSize(size)}
                            disabled={!hasStock}
                            className={`h-10 min-w-[52px] rounded-lg border px-3 text-xs font-mono font-medium transition-colors ${
                              isSelected
                                ? 'border-obsidian bg-obsidian text-cream'
                                : 'border-hairline bg-canvas text-ink hover:border-hairline-strong'
                            } ${!hasStock ? 'opacity-35 cursor-not-allowed line-through' : ''}`}
                          >
                            {size}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-xs text-ink-muted">No sizes available for this color.</p>
                  )}

                  <AnimatePresence initial={false}>
                    {isSizeChartOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="mt-4 overflow-x-auto rounded-xl border border-hairline bg-canvas">
                          <table className="min-w-full text-xs text-left tabular-nums">
                            <thead className="border-b border-hairline bg-surface-muted">
                              <tr>
                                <th className="px-4 py-2.5 font-medium text-ink">Size</th>
                                <th className="px-4 py-2.5 font-medium text-ink">Chest</th>
                                <th className="px-4 py-2.5 font-medium text-ink">Length</th>
                                <th className="px-4 py-2.5 font-medium text-ink">Sleeve</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-hairline">
                              {sizeChartRows.map(({ size, metrics }) => (
                                <tr
                                  key={size}
                                  className={size === selectedSize ? 'bg-cream/40 font-medium' : ''}
                                >
                                  <td className="px-4 py-2.5 font-mono text-burgundy">
                                    {size}
                                  </td>
                                  <td className="px-4 py-2.5 text-ink-secondary">{metrics.chest}</td>
                                  <td className="px-4 py-2.5 text-ink-secondary">{metrics.length}</td>
                                  <td className="px-4 py-2.5 text-ink-secondary">{metrics.sleeve}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}

              {/* Quantity & Actions */}
              <div className="space-y-3 pt-1 border-t border-hairline">
                <div className="flex items-center gap-3 pt-3">
                  <div className="inline-flex h-12 items-center rounded-lg border border-hairline-strong bg-canvas">
                    <button
                      type="button"
                      onClick={() => handleQuantityChange(quantity - 1)}
                      disabled={quantity <= 1}
                      aria-label="Decrease quantity"
                      className="px-3.5 h-full text-ink-secondary hover:text-ink disabled:opacity-35"
                    >
                      <Minus className="w-4 h-4" strokeWidth={1.5} />
                    </button>
                    <span className="tabular-nums text-sm font-medium w-9 text-center">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleQuantityChange(quantity + 1)}
                      disabled={quantity >= availableStock || availableStock <= 0}
                      aria-label="Increase quantity"
                      className="px-3.5 h-full text-ink-secondary hover:text-ink disabled:opacity-35"
                    >
                      <Plus className="w-4 h-4" strokeWidth={1.5} />
                    </button>
                  </div>

                  <KineticButton
                    type="button"
                    onClick={handleAddToCart}
                    disabled={!currentVariant || availableStock <= 0 || currentVariant.quantity <= 0}
                    variant="primary"
                    size="lg"
                    className="flex-1 h-12"
                    showArrow={false}
                    leftIcon={<ShoppingBag className="w-4 h-4" strokeWidth={1.5} />}
                  >
                    {!currentVariant || currentVariant.quantity <= 0
                      ? 'Out of stock'
                      : availableStock <= 0
                        ? 'Stock limit reached'
                        : 'Add to bag'}
                  </KineticButton>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <KineticButton
                    type="button"
                    onClick={handleWishlistToggle}
                    variant={isInWishlist ? 'secondary' : 'outline'}
                    size="md"
                    showArrow={false}
                    leftIcon={
                      <Heart
                        className={`w-4 h-4 ${isInWishlist ? 'fill-current text-burgundy' : ''}`}
                        strokeWidth={1.5}
                      />
                    }
                    className="w-full"
                  >
                    {isInWishlist ? 'Saved' : 'Save piece'}
                  </KineticButton>

                  <KineticButton
                    href={whatsappLink}
                    external
                    variant="outline"
                    size="md"
                    leftIcon={<MessageCircle className="w-4 h-4" strokeWidth={1.5} />}
                    className="w-full"
                  >
                    Ask on WhatsApp
                  </KineticButton>
                </div>
              </div>
            </div>

            {/* Open Parcel Assurance */}
            <div className="rounded-xl border border-burgundy/20 bg-cream/45 p-4 flex items-start gap-3">
              <Truck className="w-4 h-4 text-burgundy mt-0.5 shrink-0" strokeWidth={1.6} />
              <div>
                <p className="text-sm font-medium text-burgundy">
                  Open Parcel Cash on Delivery
                </p>
                <p className="text-xs text-ink-secondary mt-0.5 leading-relaxed">
                  1–2 business days in Lahore (PKR 500 express), 3–5 days nationwide (PKR 300;
                  free above PKR 5,000). Check fabric weight &amp; stitching before paying.
                </p>
              </div>
            </div>

            {/* Technical Spec Grid & Care */}
            <div className="rounded-xl border border-hairline bg-surface p-5 space-y-4">
              <dl className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <dt className="spec-label text-ink-muted">Fabric</dt>
                  <dd className="mt-1 font-medium text-ink">{fabricBlend}</dd>
                </div>
                <div>
                  <dt className="spec-label text-ink-muted">Weight</dt>
                  <dd className="mt-1 font-medium text-ink tabular-nums">{garmentWeight}</dd>
                </div>
                <div>
                  <dt className="spec-label text-ink-muted">Fit</dt>
                  <dd className="mt-1 font-medium text-ink">{fitNote}</dd>
                </div>
                <div>
                  <dt className="spec-label text-ink-muted">Returns</dt>
                  <dd className="mt-1 font-medium text-ink">7-day unused exchange</dd>
                </div>
              </dl>

              <div className="border-t border-hairline pt-4">
                <p className="spec-label text-ink-muted mb-2">Care Instructions</p>
                <ul className="space-y-1 text-xs text-ink-secondary">
                  {careInstructionsList.map((instruction, index) => (
                    <li key={index} className="flex items-center gap-2">
                      <span className="h-1 w-1 rounded-full bg-burgundy/60 shrink-0" />
                      <span>{instruction}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 rounded-xl border border-hairline bg-surface py-3.5 px-2 text-center">
              <div className="space-y-1">
                <Truck className="w-4 h-4 text-burgundy mx-auto" strokeWidth={1.5} />
                <p className="text-xs text-ink-secondary">PKR 5,000+ free</p>
              </div>
              <div className="space-y-1">
                <ShieldCheck className="w-4 h-4 text-burgundy mx-auto" strokeWidth={1.5} />
                <p className="text-xs text-ink-secondary">Open parcel COD</p>
              </div>
              <div className="space-y-1">
                <RotateCcw className="w-4 h-4 text-burgundy mx-auto" strokeWidth={1.5} />
                <p className="text-xs text-ink-secondary">7-day exchange</p>
              </div>
            </div>
          </div>
        </div>

        {/* Related Products (4:3 ilborghista ratio, slug links) */}
        {relatedProducts.length > 0 && (
          <section className="mt-16 border-t border-hairline pt-12">
            <div className="mb-8 flex items-end justify-between">
              <div>
                <p className="spec-label text-burgundy mb-1">More Pieces</p>
                <h2 className="text-2xl font-medium text-ink">You might also wear</h2>
              </div>
              <KineticButton href="/collections" variant="outline" size="sm">
                All collections
              </KineticButton>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map((item) => (
                <Link
                  key={item.id}
                  href={`/products/${item.slug || item.id}`}
                  className="group block rounded-xl border border-hairline bg-surface overflow-hidden transition-colors hover:border-burgundy/40"
                >
                  <div className="relative aspect-[4/3] bg-surface-muted overflow-hidden">
                    <SafeImage
                      src={item.image}
                      alt={item.title}
                      fill
                      className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                      sizes="(max-width: 768px) 100vw, 25vw"
                    />
                  </div>
                  <div className="p-4">
                    <h3 className="text-sm font-medium text-ink truncate group-hover:text-burgundy transition-colors">
                      {item.title}
                    </h3>
                    <div className="mt-1 flex items-baseline gap-2 tabular-nums">
                      <span className="text-sm font-semibold text-burgundy">
                        {formatPrice(item.price)}
                      </span>
                      {item.compareAtPrice && (
                        <span className="text-xs text-ink-muted line-through">
                          {formatPrice(item.compareAtPrice)}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {faqSection && <div className="mt-16">{faqSection}</div>}
      </div>
    </main>
  );
}
