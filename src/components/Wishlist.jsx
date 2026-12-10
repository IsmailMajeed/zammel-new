'use client';

import { useState } from 'react';
import Link from 'next/link';
import SafeImage from '@/components/ui/SafeImage';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShoppingBag, Trash2, Heart } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import { closeWishlist, removeFromWishlist, clearWishlist } from '@/redux/slices/Wishlist';
import { addToCart } from '@/redux/slices/Cart';
import { toast } from 'sonner';
import { BRAND } from '@/utils/brandConstants';
import KineticButton from '@/components/motion/KineticButton';

export default function Wishlist() {
  const [removingId, setRemovingId] = useState(null);
  const dispatch = useDispatch();
  const { items, isOpen } = useSelector((state) => state.wishlist);

  const formatPrice = (price) =>
    new Intl.NumberFormat('en-PK', {
      style: 'currency',
      currency: 'PKR',
      minimumFractionDigits: 0,
    }).format(Math.round(price));

  const handleRemoveItem = (id) => {
    setRemovingId(id);
    setTimeout(() => {
      dispatch(removeFromWishlist(id));
      setRemovingId(null);
      toast('Removed from wishlist');
    }, 180);
  };

  const handleClearWishlist = () => {
    dispatch(clearWishlist());
    toast('Wishlist cleared');
  };

  const handleAddToCart = (product) => {
    const firstVariant = product._fullData?.variants?.[0];
    const color = firstVariant?.color || product.colors?.[0] || '';
    const size = firstVariant?.size || product.sizes?.[0] || '';
    dispatch(
      addToCart({
        id: `${product.id}-${color}-${size}`,
        productId: product.id,
        name: product.title,
        price: product.price,
        images: [product.image],
        brand: BRAND.name,
        color,
        size,
        quantity: 1,
        maxQuantity: firstVariant?.quantity || 10,
      })
    );
    toast.success('Added to bag', { description: product.title });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/35 backdrop-blur-[2px] z-50"
            onClick={() => dispatch(closeWishlist())}
          />

          <motion.aside
            data-lenis-prevent
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            aria-label="Wishlist"
            className="fixed right-0 top-0 h-full w-full max-w-md bg-canvas border-l border-hairline shadow-2xl z-50 flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-hairline">
              <div className="flex items-center gap-2.5">
                <Heart className="w-4 h-4 text-ink" strokeWidth={1.5} />
                <span className="text-base font-medium text-ink">
                  Saved <span className="tabular-nums text-ink-muted">({items.length})</span>
                </span>
              </div>
              <button
                type="button"
                onClick={() => dispatch(closeWishlist())}
                aria-label="Close wishlist"
                className="p-2 rounded-lg text-ink-secondary hover:bg-surface-muted hover:text-ink transition-colors"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full p-8 text-center">
                  <Heart className="w-10 h-10 text-ink-muted mb-4" strokeWidth={1.5} />
                  <h3 className="text-base font-medium text-ink mb-2">No saved pieces</h3>
                  <p className="text-sm text-ink-secondary mb-6 max-w-xs">
                    Save garments you want to revisit later.
                  </p>
                  <KineticButton
                    href="/collections"
                    onClick={() => dispatch(closeWishlist())}
                    variant="primary"
                    size="sm"
                  >
                    Explore Collections
                  </KineticButton>
                </div>
              ) : (
                <div className="p-6 space-y-4">
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={handleClearWishlist}
                      className="inline-flex items-center gap-1.5 text-xs text-ink-muted hover:text-ink transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                      <span>Clear saved</span>
                    </button>
                  </div>

                  <div className="divide-y divide-hairline border-y border-hairline">
                    {items.map((item) => (
                      <div
                        key={item.id}
                        className={`py-4 flex gap-4 transition-opacity duration-200 ${
                          removingId === item.id ? 'opacity-30' : 'opacity-100'
                        }`}
                      >
                        <Link
                          href={`/products/${item.slug || item.id}`}
                          onClick={() => dispatch(closeWishlist())}
                          className="relative w-20 h-24 bg-surface-muted rounded-lg overflow-hidden shrink-0 border border-hairline"
                        >
                          <SafeImage
                            src={item.image}
                            alt={item.title}
                            fill
                            compact
                            className="object-cover"
                            sizes="80px"
                          />
                        </Link>

                        <div className="flex-1 min-w-0 flex flex-col justify-between">
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <Link
                                href={`/products/${item.slug || item.id}`}
                                onClick={() => dispatch(closeWishlist())}
                                className="text-sm font-medium text-ink line-clamp-1 hover:text-terracotta transition-colors"
                              >
                                {item.title}
                              </Link>
                              <button
                                type="button"
                                onClick={() => handleRemoveItem(item.id)}
                                aria-label={`Remove ${item.title}`}
                                className="text-ink-muted hover:text-ink p-1 transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                              </button>
                            </div>
                            <p className="mt-1 tabular-nums text-sm font-semibold text-ink">
                              {formatPrice(item.price)}
                            </p>
                          </div>

                          <KineticButton
                            type="button"
                            onClick={() => handleAddToCart(item)}
                            variant="primary"
                            size="xs"
                            showArrow={false}
                            leftIcon={<ShoppingBag className="w-3.5 h-3.5" strokeWidth={1.5} />}
                            className="mt-3"
                          >
                            Add to bag
                          </KineticButton>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
