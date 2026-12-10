'use client';

import { useState } from 'react';
import Link from 'next/link';
import SafeImage from '@/components/ui/SafeImage';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Minus, ShoppingBag, Trash2 } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import {
  closeCart,
  updateQuantity,
  removeFromCart,
  clearCart,
} from '@/redux/slices/Cart';
import { useGetSettingsQuery } from '@/redux/api/Settings';
import { toast } from 'sonner';
import KineticButton from '@/components/motion/KineticButton';

export default function Cart() {
  const [removingId, setRemovingId] = useState(null);
  const dispatch = useDispatch();
  const { items, itemCount, isOpen } = useSelector((state) => state.cart);

  const { data: settingsData } = useGetSettingsQuery();
  const settings = settingsData?.data?.settings;

  const formatPrice = (price) =>
    new Intl.NumberFormat('en-PK', {
      style: 'currency',
      currency: 'PKR',
      minimumFractionDigits: 0,
    }).format(Math.round(price));

  const handleQuantityChange = (id, newQuantity) => {
    if (newQuantity <= 0) {
      handleRemoveItem(id);
    } else {
      dispatch(updateQuantity({ id, quantity: newQuantity }));
    }
  };

  const handleRemoveItem = (id) => {
    setRemovingId(id);
    setTimeout(() => {
      dispatch(removeFromCart(id));
      setRemovingId(null);
      toast('Removed from bag');
    }, 180);
  };

  const handleClearCart = () => {
    dispatch(clearCart());
    toast('Bag cleared');
  };

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const tax = (() => {
    if (!settings?.tax?.enabled) return 0;
    const taxSettings = settings.tax;
    if (taxSettings.type === 'percentage') {
      return Math.round((subtotal * taxSettings.value) / 100);
    }
    return Math.round(taxSettings.value || 0);
  })();

  const finalTotal = subtotal + tax;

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
            onClick={() => dispatch(closeCart())}
          />

          <motion.aside
            data-lenis-prevent
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            aria-label="Shopping bag"
            className="fixed right-0 top-0 h-full w-full max-w-md bg-canvas border-l border-hairline shadow-2xl z-50 flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-hairline">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-4 h-4 text-ink" strokeWidth={1.5} />
                <span className="text-base font-medium text-ink">
                  Bag <span className="tabular-nums text-ink-muted">({itemCount})</span>
                </span>
              </div>
              <button
                type="button"
                onClick={() => dispatch(closeCart())}
                aria-label="Close shopping bag"
                className="p-2 rounded-lg text-ink-secondary hover:bg-surface-muted hover:text-ink transition-colors"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full p-8 text-center">
                  <ShoppingBag className="w-10 h-10 text-ink-muted mb-4" strokeWidth={1.5} />
                  <h3 className="text-base font-medium text-ink mb-2">Your bag is empty</h3>
                  <p className="text-sm text-ink-secondary mb-6 max-w-xs">
                    Browse our heavyweight hoodies and essentials — inspect before you pay.
                  </p>
                  <KineticButton
                    href="/collections"
                    onClick={() => dispatch(closeCart())}
                    variant="primary"
                    size="sm"
                  >
                    Browse Collections
                  </KineticButton>
                </div>
              ) : (
                <div className="p-6 space-y-4">
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={handleClearCart}
                      className="inline-flex items-center gap-1.5 text-xs text-ink-muted hover:text-ink transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                      <span>Clear bag</span>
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
                        <div className="relative w-20 h-24 bg-surface-muted rounded-lg overflow-hidden shrink-0 border border-hairline">
                          <SafeImage
                            src={item.images?.[0]}
                            alt={item.name}
                            fill
                            compact
                            className="object-cover"
                            sizes="80px"
                          />
                        </div>

                        <div className="flex-1 min-w-0 flex flex-col justify-between">
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <h4 className="text-sm font-medium text-ink line-clamp-1">
                                {item.name}
                              </h4>
                              <button
                                type="button"
                                onClick={() => handleRemoveItem(item.id)}
                                aria-label={`Remove ${item.name}`}
                                className="text-ink-muted hover:text-ink p-1 transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                              </button>
                            </div>

                            {(item.size || item.color) && (
                              <p className="mt-1 text-xs text-ink-muted">
                                {[item.color, item.size].filter(Boolean).join(' · ')}
                              </p>
                            )}
                          </div>

                          <div className="mt-3 flex items-center justify-between">
                            <div className="inline-flex items-center rounded-lg border border-hairline bg-surface">
                              <button
                                type="button"
                                onClick={() =>
                                  handleQuantityChange(item.id, item.quantity - 1)
                                }
                                aria-label={`Decrease quantity of ${item.name}`}
                                disabled={item.quantity <= 1}
                                className="p-1.5 text-ink-secondary hover:text-ink disabled:opacity-35"
                              >
                                <Minus className="w-3 h-3" strokeWidth={1.5} />
                              </button>
                              <span className="tabular-nums text-xs font-medium text-ink min-w-[28px] text-center">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  handleQuantityChange(item.id, item.quantity + 1)
                                }
                                aria-label={`Increase quantity of ${item.name}`}
                                className="p-1.5 text-ink-secondary hover:text-ink"
                              >
                                <Plus className="w-3 h-3" strokeWidth={1.5} />
                              </button>
                            </div>

                            <span className="tabular-nums text-sm font-semibold text-ink">
                              {formatPrice(item.price * item.quantity)}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="border-t border-hairline p-6 space-y-4 bg-surface">
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-ink-secondary">Subtotal</span>
                    <span className="tabular-nums text-ink">{formatPrice(subtotal)}</span>
                  </div>
                  {tax > 0 && (
                    <div className="flex justify-between">
                      <span className="text-ink-secondary">Tax</span>
                      <span className="tabular-nums text-ink">{formatPrice(tax)}</span>
                    </div>
                  )}
                  <div className="border-t border-hairline pt-2.5 flex justify-between font-semibold">
                    <span className="text-ink">Total</span>
                    <span className="tabular-nums text-ink">{formatPrice(finalTotal)}</span>
                  </div>
                </div>

                <KineticButton
                  href="/checkout"
                  onClick={() => dispatch(closeCart())}
                  variant="primary"
                  size="md"
                  className="w-full"
                >
                  Proceed to Checkout
                </KineticButton>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
