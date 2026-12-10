'use client';

import { useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useGetOrderByIdQuery } from '@/redux/api/Orders';
import Link from 'next/link';
import { ArrowLeft, CheckCircle, Package, Truck, Home } from 'lucide-react';
import { OrderConfirmationSkeleton } from '@/components/ui/Skeletons';
import SafeImage from '@/components/ui/SafeImage';
import KineticButton from '@/components/motion/KineticButton';

export default function OrderConfirmationPage() {
  const params = useParams();
  const router = useRouter();
  const orderId = params?.id;

  const { data, isLoading, isError } = useGetOrderByIdQuery(orderId);

  const order = data?.data?.order;

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-PK', {
      style: 'currency',
      currency: 'PKR',
      minimumFractionDigits: 0,
    }).format(Math.round(price));
  };

  if (isLoading) {
    return <OrderConfirmationSkeleton />;
  }

  if (isError || !order) {
    return (
      <main className="min-h-screen bg-canvas text-ink py-12">
        <div className="container max-w-4xl">
          <div className="rounded-2xl border border-hairline bg-surface p-10 text-center">
            <h1 className="text-3xl font-medium text-ink mb-3">Order Not Found</h1>
            <p className="text-sm text-ink-secondary mb-8">
              The order you are looking for does not exist or may have been removed.
            </p>
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-6 py-3 bg-obsidian text-cream rounded-lg hover:bg-obsidian-surface transition-colors text-sm font-medium"
            >
              <Home className="w-4 h-4" strokeWidth={1.5} />
              <span>Go to Store</span>
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-canvas text-ink py-12">
      <div className="container max-w-4xl">
        {/* Header */}
        <div className="mb-8">
          <Link
            href="/"
            className="inline-flex items-center text-xs text-ink-muted hover:text-burgundy mb-4 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-2" strokeWidth={1.5} />
            Back to Store
          </Link>
          <div className="flex items-center gap-3 mb-2">
            <CheckCircle className="w-7 h-7 text-emerald-700" strokeWidth={1.5} />
            <h1 className="text-3xl font-medium tracking-[-0.02em] text-ink">
              Order Confirmed
            </h1>
          </div>
          <p className="text-sm text-ink-secondary">
            We have received your order and will prepare it for open-parcel dispatch shortly.
          </p>
        </div>

        {/* Order Details */}
        <div className="bg-surface rounded-2xl border border-hairline p-6 sm:p-7 mb-6">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div>
              <p className="spec-label text-ink-muted">Order Number</p>
              <p className="text-lg font-medium font-mono text-ink mt-1">{order.orderNumber}</p>
            </div>
            <div className="text-right">
              <p className="spec-label text-ink-muted mb-1">Order Status</p>
              <span
                className={`inline-block px-3 py-1 rounded-md text-xs font-medium ${
                  order.orderStatus === 'pending'
                    ? 'bg-amber-100/80 text-amber-900'
                    : order.orderStatus === 'processing'
                      ? 'bg-cream text-burgundy'
                      : order.orderStatus === 'shipped'
                        ? 'bg-stone-200/80 text-stone-800'
                        : order.orderStatus === 'delivered'
                          ? 'bg-emerald-100/80 text-emerald-900'
                          : 'bg-red-100/80 text-red-900'
                }`}
              >
                {order.orderStatus.charAt(0).toUpperCase() + order.orderStatus.slice(1)}
              </span>
            </div>
          </div>

          {/* Order Items */}
          <div className="border-t border-hairline pt-6 mb-6">
            <h2 className="text-base font-medium text-ink mb-4">Order Items</h2>
            <div className="space-y-4">
              {order.items.map((item, index) => (
                <div key={index} className="flex items-center gap-4">
                  <div className="relative w-16 h-16 bg-surface-muted rounded-lg border border-hairline overflow-hidden shrink-0">
                    <SafeImage
                      src={item.images?.[0]}
                      alt={item.productName || 'Order item'}
                      fill
                      compact
                      sizes="64px"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-medium text-ink">{item.productName}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      {item.variant?.size && (
                        <span className="text-xs bg-surface-muted text-ink-secondary px-2 py-0.5 rounded">
                          {item.variant.size}
                        </span>
                      )}
                      {item.variant?.color && (
                        <span className="text-xs bg-surface-muted text-ink-secondary px-2 py-0.5 rounded">
                          {item.variant.color}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="text-right tabular-nums">
                    <p className="text-xs text-ink-muted">Qty: {item.quantity}</p>
                    <p className="text-sm font-medium text-ink mt-0.5">
                      {formatPrice(item.price * item.quantity)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Order Summary */}
          <div className="border-t border-hairline pt-6">
            <div className="space-y-2 tabular-nums">
              <div className="flex justify-between text-sm">
                <span className="text-ink-secondary">Subtotal</span>
                <span className="text-ink">{formatPrice(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-ink-secondary">Shipping</span>
                <span className="text-ink">
                  {order.shipping === 0 ? 'Free' : formatPrice(order.shipping)}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-ink-secondary">Tax</span>
                <span className="text-ink">{formatPrice(order.tax)}</span>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-ink-secondary">Discount</span>
                  <span className="text-emerald-700">-{formatPrice(order.discount)}</span>
                </div>
              )}
              <div className="border-t border-hairline pt-3">
                <div className="flex justify-between font-medium text-base">
                  <span className="text-ink">Total</span>
                  <span className="text-burgundy">{formatPrice(order.total)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Shipping Address */}
        <div className="bg-surface rounded-2xl border border-hairline p-6 sm:p-7 mb-6">
          <h2 className="text-base font-medium text-ink mb-4">Shipping Address</h2>
          <div className="text-sm text-ink-secondary space-y-1">
            <p className="font-medium text-ink">
              {order.shippingAddress.firstName} {order.shippingAddress.lastName}
            </p>
            <p>{order.shippingAddress.address}</p>
            <p>
              {order.shippingAddress.city}, {order.shippingAddress.postalCode}
            </p>
            <p className="pt-2">
              <span className="font-medium text-ink">Email:</span> {order.shippingAddress.email}
            </p>
            <p className="tabular-nums">
              <span className="font-medium text-ink">Phone:</span> {order.shippingAddress.phone}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3">
          <KineticButton
            href="/"
            variant="primary"
            size="md"
            className="flex-1"
          >
            Continue Shopping
          </KineticButton>
          <KineticButton
            href="/profile"
            variant="outline"
            size="md"
            showArrow={false}
            className="flex-1"
          >
            View Account
          </KineticButton>
        </div>
      </div>
    </main>
  );
}

