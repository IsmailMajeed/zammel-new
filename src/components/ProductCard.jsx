'use client';

import { useState, useMemo } from 'react';
import SafeImage from '@/components/ui/SafeImage';
import { useRouter } from 'next/navigation';
import { Heart, ShoppingBag, Check } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import { addToCart } from '@/redux/slices/Cart';
import { addToWishlist, removeFromWishlist } from '@/redux/slices/Wishlist';
import { toast } from 'sonner';
import { BRAND } from '@/utils/brandConstants';
import { getVariantByColorAndSize } from '@/utils/productTransformers';
import KineticButton from '@/components/motion/KineticButton';

export default function ProductCard({ product }) {
  const {
    id,
    slug,
    title,
    price,
    compareAtPrice,
    discountPercentage,
    image,
    hoverImage,
    sizes = ['M', 'L', 'XL'],
    colors = [],
    badge = 'new',
    gsm,
    _fullData,
  } = product;

  const dispatch = useDispatch();
  const router = useRouter();
  const { items: wishlistItems } = useSelector((state) => state.wishlist);
  const { items: cartItems } = useSelector((state) => state.cart);
  const [chosenSize, setChosenSize] = useState('');
  const [chosenColor, setChosenColor] = useState('');

  const selectedColor =
    chosenColor && colors.includes(chosenColor) ? chosenColor : colors[0] || '';

  const availableSizesForColor = useMemo(() => {
    if (!_fullData || !selectedColor) return sizes;
    const colorVariants =
      _fullData.variants?.filter(
        (v) => v.color?.toLowerCase() === selectedColor?.toLowerCase()
      ) || [];
    const availableSizes = [...new Set(colorVariants.map((v) => v.size).filter(Boolean))];
    return availableSizes.length > 0 ? availableSizes : sizes;
  }, [_fullData, selectedColor, sizes]);

  const selectedSize =
    chosenSize && availableSizesForColor.includes(chosenSize)
      ? chosenSize
      : availableSizesForColor[0] || '';

  const isInWishlist = wishlistItems.some((item) => item.id === id);

  const currentVariant = useMemo(() => {
    if (!_fullData) return null;
    return getVariantByColorAndSize(_fullData, selectedColor, selectedSize);
  }, [_fullData, selectedColor, selectedSize]);

  const currentImage = useMemo(() => {
    if (currentVariant?.images?.length > 0) {
      return currentVariant.images[0];
    }
    return image;
  }, [currentVariant, image]);

  const stockQuantity = currentVariant?.quantity || 0;
  const isOutOfStock = stockQuantity <= 0;

  const cartItemId = `${id}-${selectedColor}-${selectedSize}`;
  const cartQuantity = cartItems.find((item) => item.id === cartItemId)?.quantity || 0;
  const availableStock = stockQuantity - cartQuantity;

  const currentPrice = useMemo(() => {
    if (currentVariant) {
      const originalPrice = currentVariant.price || 0;
      const discount = currentVariant.discount || 0;
      if (discount > 0) {
        return Math.round(originalPrice * (1 - discount / 100));
      }
      return Math.round(originalPrice);
    }
    return price;
  }, [currentVariant, price]);

  const currentCompareAtPrice = useMemo(() => {
    if (currentVariant) {
      const originalPrice = currentVariant.price || 0;
      const discount = currentVariant.discount || 0;
      if (discount > 0) {
        return Math.round(originalPrice);
      }
      return null;
    }
    return compareAtPrice;
  }, [currentVariant, compareAtPrice]);

  const formatPrice = (value) =>
    new Intl.NumberFormat('en-PK', {
      style: 'currency',
      currency: 'PKR',
      minimumFractionDigits: 0,
    }).format(Math.round(value));

  const handleAddToCart = (event) => {
    event?.stopPropagation();
    if (isOutOfStock) {
      toast.error('Out of stock', { description: 'This variant is currently unavailable.' });
      return;
    }
    if (availableStock <= 0) {
      toast.error('Stock limit reached', {
        description: `Only ${stockQuantity} item(s) available.`,
      });
      return;
    }

    dispatch(
      addToCart({
        id: cartItemId,
        productId: id,
        name: title,
        price: currentPrice,
        images: [currentImage || image],
        brand: BRAND.name,
        size: selectedSize,
        color: selectedColor,
        quantity: 1,
        maxQuantity: stockQuantity,
        variant: currentVariant,
      })
    );
    toast.success('Added to bag', { description: `${title} (${selectedSize})` });
  };

  const handleWishlistToggle = (event) => {
    event?.stopPropagation();
    if (isInWishlist) {
      dispatch(removeFromWishlist(id));
      toast('Removed from wishlist', { description: title });
    } else {
      dispatch(addToWishlist(product));
      toast.success('Saved to wishlist', { description: title });
    }
  };

  const activeDiscount = currentVariant?.discount || discountPercentage || 0;

  const productHref = `/products/${slug || id}`;

  return (
    <article
      className="group flex h-full flex-col rounded-xl border border-hairline bg-surface overflow-hidden transition-colors duration-200 hover:border-hairline-strong cursor-pointer"
      role="link"
      tabIndex={0}
      onClick={() => router.push(productHref)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          router.push(productHref);
        }
      }}
    >
      {/* Image Frame (matches ilborghista 4:3 card proportions) */}
      <div className="relative aspect-[4/3] shrink-0 bg-surface-muted overflow-hidden">
        <SafeImage
          src={currentImage}
          alt={title}
          fill
          className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
        />

        {hoverImage &&
          hoverImage !== currentImage &&
          !hoverImage.includes('placeholder-product') && (
            <SafeImage
              src={hoverImage}
              alt={`${title} alternate angle`}
              fill
              className="object-cover opacity-0 transition-opacity duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:opacity-100"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            />
          )}

        {/* Top Left Tag */}
        <div className="absolute top-3 left-3 z-10 flex items-center gap-1.5">
          {activeDiscount > 0 ? (
            <span className="badge-sale">-{Math.round(activeDiscount)}%</span>
          ) : badge === 'new' ? (
            <span className="badge-new">New</span>
          ) : null}
        </div>

        {/* Top Right Quick Wishlist */}
        <button
          type="button"
          onClick={handleWishlistToggle}
          aria-label={isInWishlist ? `Remove ${title} from wishlist` : `Save ${title} to wishlist`}
          className={`absolute top-3 right-3 z-10 flex h-8 w-8 items-center justify-center rounded-lg border transition-colors duration-150 ${
            isInWishlist
              ? 'border-obsidian bg-obsidian text-canvas'
              : 'border-hairline bg-surface/90 text-ink hover:bg-surface'
          }`}
        >
          <Heart className={`w-4 h-4 ${isInWishlist ? 'fill-current' : ''}`} strokeWidth={1.5} />
        </button>

        {/* Garment Spec Overlay Tag */}
        {gsm && (
          <span className="spec-label absolute bottom-3 left-3 z-10 rounded bg-canvas/90 px-2 py-1 text-ink">
            {gsm} GSM
          </span>
        )}
      </div>

      {/* Product Metadata & Controls */}
      <div className="flex flex-1 flex-col justify-between p-4 gap-3">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-sm font-medium text-ink line-clamp-1 group-hover:text-terracotta transition-colors">
              {title}
            </h3>
          </div>

          <div className="mt-1.5 flex items-baseline gap-2 tabular-nums">
            <span className="text-sm font-semibold text-ink">{formatPrice(currentPrice)}</span>
            {currentCompareAtPrice && currentCompareAtPrice > currentPrice && (
              <span className="text-xs text-ink-muted line-through">
                {formatPrice(currentCompareAtPrice)}
              </span>
            )}
          </div>
        </div>

        {/* Swatches & Sizes */}
        <div className="space-y-2.5">
          {colors && colors.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              {colors.map((color, index) => {
                const colorVariant = _fullData?.variants?.find(
                  (v) => v.color?.toLowerCase() === color?.toLowerCase()
                );
                const colorVariants =
                  _fullData?.variants?.filter(
                    (v) => v.color?.toLowerCase() === color?.toLowerCase()
                  ) || [];
                const hasAvailableStock = colorVariants.some((v) => (v.quantity || 0) > 0);
                const colorCode = colorVariant?.colorCode;
                const isSelected = selectedColor === color;

                return (
                  <button
                    key={index}
                    type="button"
                    onClick={(event) => {
                      event.preventDefault();
                      event.stopPropagation();
                      setChosenColor(color);
                    }}
                    disabled={!hasAvailableStock}
                    title={!hasAvailableStock ? 'Out of stock' : color}
                    className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs transition-colors ${
                      isSelected
                        ? 'border-obsidian bg-surface-muted text-ink font-medium'
                        : 'border-hairline text-ink-secondary hover:border-hairline-strong'
                    } ${!hasAvailableStock ? 'opacity-40 cursor-not-allowed' : ''}`}
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full border border-hairline-strong"
                      style={{ backgroundColor: colorCode || '#141413' }}
                    />
                    {colors.length <= 3 && <span>{color}</span>}
                    {isSelected && <Check className="h-3 w-3 text-ink" strokeWidth={1.75} />}
                  </button>
                );
              })}
            </div>
          )}

          {selectedColor && (
            <div className="flex flex-wrap gap-1">
              {availableSizesForColor.map((size) => {
                const variant = _fullData
                  ? getVariantByColorAndSize(_fullData, selectedColor, size)
                  : null;
                const isAvailable = (variant?.quantity || 0) > 0;
                const isSelected = selectedSize === size;

                return (
                  <button
                    key={size}
                    type="button"
                    onClick={(event) => {
                      event.preventDefault();
                      event.stopPropagation();
                      setChosenSize(size);
                    }}
                    disabled={!isAvailable}
                    className={`rounded-md border px-2 py-1 text-xs font-mono transition-colors ${
                      isSelected
                        ? 'border-obsidian bg-obsidian text-canvas'
                        : 'border-hairline text-ink-secondary hover:border-hairline-strong'
                    } ${!isAvailable ? 'opacity-35 cursor-not-allowed line-through' : ''}`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <KineticButton
          type="button"
          onClick={handleAddToCart}
          disabled={isOutOfStock || availableStock <= 0}
          variant="primary"
          size="sm"
          showArrow={false}
          leftIcon={<ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.5} />}
          className="mt-1 w-full"
        >
          {isOutOfStock
            ? 'Out of stock'
            : availableStock <= 0
              ? 'Stock limit reached'
              : 'Add to bag'}
        </KineticButton>
      </div>
    </article>
  );
}
