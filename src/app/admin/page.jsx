'use client';

import React, { useEffect } from 'react';
import { FaShoppingCart, FaBox, FaUsers, FaDollarSign, FaEye } from 'react-icons/fa';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useGetDashboardStatsQuery } from '@/redux/api/Dashboard';
import { useRouter } from 'next/navigation';
import useRefetchOnWindowFocus from '@/hooks/useRefetchOnWindowFocus';
import AdminNotifications from '@/components/AdminNotifications';
import { AdminDashboardSkeleton } from '@/components/ui/Skeletons';

export default function AdminDashboardPage() {
  const router = useRouter();
  const { data: dashboardData, isLoading, error, refetch } = useGetDashboardStatsQuery();

  useRefetchOnWindowFocus(refetch);

  useEffect(() => {
    refetch();
  }, [refetch]);

  const stats = dashboardData?.data?.stats || {
    totalRevenue: 0,
    totalOrders: 0,
    pendingOrders: 0,
    totalProducts: 0,
    totalCustomers: 0,
    recentOrders: [],
  };

  const formatPrice = (price) =>
    new Intl.NumberFormat('en-PK', {
      style: 'currency',
      currency: 'PKR',
      minimumFractionDigits: 0,
    }).format(price);

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { bg: 'bg-amber-100/80', text: 'text-amber-900', label: 'Pending' },
      processing: { bg: 'bg-cream/80', text: 'text-burgundy', label: 'Processing' },
      shipped: { bg: 'bg-stone-200/80', text: 'text-stone-800', label: 'Shipped' },
      delivered: { bg: 'bg-emerald-100/80', text: 'text-emerald-900', label: 'Delivered' },
      cancelled: { bg: 'bg-red-100/80', text: 'text-red-900', label: 'Cancelled' },
    };

    const config = statusConfig[status] || statusConfig.pending;
    return (
      <span className={`px-2.5 py-0.5 rounded-md text-xs font-medium ${config.bg} ${config.text}`}>
        {config.label}
      </span>
    );
  };

  if (isLoading) {
    return <AdminDashboardSkeleton />;
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[360px] bg-cardBackground border border-hairline rounded-xl p-6">
        <div className="text-center space-y-2">
          <p className="text-red-700 font-medium">Failed to load dashboard</p>
          <p className="text-sm text-mutedForeground">
            {error?.data?.message || 'Please try again later.'}
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="mt-2 px-4 py-2 text-xs font-medium rounded-lg bg-primary text-cream hover:bg-primaryHover transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-hairline pb-5">
        <div>
          <p className="spec-label text-burgundy mb-1">Operations</p>
          <h1 className="text-2xl font-medium tracking-[-0.02em] text-ink">
            Store Overview
          </h1>
          <p className="text-sm text-mutedForeground mt-0.5">
            Revenue, order queue, and catalog counts
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Link
            href="/admin/orders/list"
            className="px-3.5 py-2 rounded-lg border border-hairline-strong bg-cardBackground text-xs font-medium text-ink hover:bg-secondaryBackground transition-colors"
          >
            Manage Orders
          </Link>
          <Link
            href="/admin/products/add"
            className="px-3.5 py-2 rounded-lg bg-primary text-xs font-medium text-cream hover:bg-primaryHover transition-colors"
          >
            Add Product
          </Link>
        </div>
      </div>

      {/* Stat Cards — Numbers with clear labels */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1], delay: 0.03 }}
          className="bg-cardBackground border border-hairline p-5 rounded-xl"
        >
          <div className="flex items-center justify-between text-mutedForeground">
            <span className="text-xs font-medium">Total Revenue</span>
            <FaDollarSign className="w-3.5 h-3.5 text-burgundy/75" />
          </div>
          <p className="text-2xl font-medium tabular-nums text-ink mt-2">
            {formatPrice(stats.totalRevenue || 0)}
          </p>
          <p className="text-xs text-mutedForeground mt-2">Paid orders</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1], delay: 0.06 }}
          className="bg-cardBackground border border-hairline p-5 rounded-xl"
        >
          <div className="flex items-center justify-between text-mutedForeground">
            <span className="text-xs font-medium">Total Orders</span>
            <FaShoppingCart className="w-3.5 h-3.5 text-burgundy/75" />
          </div>
          <p className="text-2xl font-medium tabular-nums text-ink mt-2">
            {stats.totalOrders || 0}
          </p>
          <p className="text-xs font-medium tabular-nums text-burgundy mt-2">
            {stats.pendingOrders || 0} pending fulfillment
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1], delay: 0.09 }}
          className="bg-cardBackground border border-hairline p-5 rounded-xl"
        >
          <div className="flex items-center justify-between text-mutedForeground">
            <span className="text-xs font-medium">Total Products</span>
            <FaBox className="w-3.5 h-3.5 text-burgundy/75" />
          </div>
          <p className="text-2xl font-medium tabular-nums text-ink mt-2">
            {stats.totalProducts || 0}
          </p>
          <p className="text-xs text-mutedForeground mt-2">Active products</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1], delay: 0.12 }}
          className="bg-cardBackground border border-hairline p-5 rounded-xl"
        >
          <div className="flex items-center justify-between text-mutedForeground">
            <span className="text-xs font-medium">Customers</span>
            <FaUsers className="w-3.5 h-3.5 text-burgundy/75" />
          </div>
          <p className="text-2xl font-medium tabular-nums text-ink mt-2">
            {stats.totalCustomers || 0}
          </p>
          <p className="text-xs text-mutedForeground mt-2">Registered accounts</p>
        </motion.div>
      </div>

      {/* Recent Orders */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1], delay: 0.16 }}
        className="bg-cardBackground border border-hairline p-6 rounded-xl"
      >
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-base font-medium text-ink">Recent Orders</h2>
          <Link
            href="/admin/orders/list"
            className="text-primary hover:text-primaryHover text-xs font-medium underline underline-offset-4"
          >
            View All
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead>
              <tr className="border-b border-hairline text-xs text-mutedForeground">
                <th className="text-left py-3 px-4 font-medium">Order ID</th>
                <th className="text-left py-3 px-4 font-medium">Customer</th>
                <th className="text-left py-3 px-4 font-medium">Products</th>
                <th className="text-left py-3 px-4 font-medium">Total</th>
                <th className="text-left py-3 px-4 font-medium">Status</th>
                <th className="text-left py-3 px-4 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {stats.recentOrders && stats.recentOrders.length > 0 ? (
                stats.recentOrders.map((order) => (
                  <tr key={order._id} className="border-b border-hairline last:border-b-0 text-sm hover:bg-secondaryBackground/45 transition-colors">
                    <td className="py-3 px-4 font-mono text-xs text-ink">{order.orderNumber}</td>
                    <td className="py-3 px-4">
                      <div>
                        <p className="font-medium text-ink">{order.customerName}</p>
                        <p className="text-xs text-mutedForeground">{order.customerEmail}</p>
                      </div>
                    </td>
                    <td className="py-3 px-4 tabular-nums text-ink-secondary">
                      {order.itemsCount} item{order.itemsCount !== 1 ? 's' : ''}
                    </td>
                    <td className="py-3 px-4 font-medium tabular-nums text-ink">
                      {formatPrice(order.total || 0)}
                    </td>
                    <td className="py-3 px-4">{getStatusBadge(order.orderStatus)}</td>
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => router.push(`/admin/orders/${order._id}`)}
                        aria-label={`View order ${order.orderNumber}`}
                        className="text-primary hover:text-primaryHover p-1.5 rounded-md hover:bg-cream/55 transition-colors"
                      >
                        <FaEye className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-sm text-mutedForeground">
                    No recent orders
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Admin Notifications */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
        className="bg-cardBackground border border-hairline p-6 rounded-xl"
      >
        <AdminNotifications />
      </motion.div>
    </div>
  );
}
