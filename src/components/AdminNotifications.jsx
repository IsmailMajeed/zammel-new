'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  useGetAdminNotificationsQuery,
  useMarkAdminNotificationReadMutation,
  useMarkAllAdminNotificationsReadMutation,
  useDeleteAdminNotificationMutation,
} from '@/redux/api/Notifications';
import {
  Bell,
  Check,
  CheckCheck,
  Trash2,
  Package,
  Truck,
  CheckCircle2,
  XCircle,
  CreditCard,
  AlertTriangle,
  Tag,
  Sparkles,
  ArrowUpRight,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { AdminSkeletonBlock } from '@/components/ui/Skeletons';

const ICON_MAP = {
  order_placed: Package,
  order_processing: Package,
  order_shipped: Truck,
  order_delivered: CheckCircle2,
  order_cancelled: XCircle,
  payment_paid: CreditCard,
  payment_failed: AlertTriangle,
  payment_refunded: CreditCard,
  product_back_in_stock: Package,
  price_drop: Tag,
  new_product: Sparkles,
  system: Bell,
};

const TAG_STYLE_MAP = {
  order_placed: 'bg-cream/65 text-burgundy',
  order_processing: 'bg-amber-100/80 text-amber-900',
  order_shipped: 'bg-stone-200/80 text-stone-800',
  order_delivered: 'bg-emerald-100/80 text-emerald-900',
  order_cancelled: 'bg-red-100/80 text-red-900',
  payment_paid: 'bg-emerald-100/80 text-emerald-900',
  payment_failed: 'bg-red-100/80 text-red-900',
  payment_refunded: 'bg-stone-200/80 text-stone-800',
  product_back_in_stock: 'bg-emerald-100/80 text-emerald-900',
  price_drop: 'bg-amber-100/80 text-amber-900',
  new_product: 'bg-cream/65 text-burgundy',
  system: 'bg-secondaryBackground text-ink-secondary',
};

const FORMAT_TYPE_LABEL = (type = 'system') =>
  type
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());

export default function AdminNotifications() {
  const router = useRouter();
  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useGetAdminNotificationsQuery({
    read: filter === 'all' ? undefined : filter === 'unread' ? 'false' : 'true',
    page,
    limit: 20,
  });

  const [markRead] = useMarkAdminNotificationReadMutation();
  const [markAllRead] = useMarkAllAdminNotificationsReadMutation();
  const [deleteNotification] = useDeleteAdminNotificationMutation();

  const notifications = data?.data?.notifications || [];
  const unreadCount = data?.data?.unreadCount || 0;
  const pagination = data?.data?.pagination || {};

  const handleMarkRead = async (id, currentReadStatus) => {
    try {
      await markRead({ id, read: !currentReadStatus }).unwrap();
    } catch (error) {
      console.error('Failed to mark notification:', error);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllRead().unwrap();
    } catch (error) {
      console.error('Failed to mark all as read:', error);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteNotification(id).unwrap();
    } catch (error) {
      console.error('Failed to delete notification:', error);
    }
  };

  const handleNotificationClick = async (notification) => {
    if (!notification.read) {
      await handleMarkRead(notification._id, false);
    }

    if (notification.link) {
      router.push(notification.link);
    }
  };

  return (
    <div className="bg-cardBackground rounded-xl border border-hairline overflow-hidden">
      <div className="px-6 py-4 border-b border-hairline flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-cream/65 text-burgundy flex items-center justify-center shrink-0">
            <Bell className="w-4 h-4 stroke-[1.5]" />
          </div>
          <div>
            <h2 className="text-base font-medium text-ink">Admin Notifications</h2>
            <p className="text-xs text-mutedForeground tabular-nums">
              {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}
            </p>
          </div>
        </div>
        {unreadCount > 0 && (
          <button
            type="button"
            onClick={handleMarkAllRead}
            className="text-xs text-burgundy hover:text-primaryHover font-medium inline-flex items-center gap-1.5 underline underline-offset-4"
          >
            <CheckCheck className="w-3.5 h-3.5" />
            Mark all read
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="px-6 py-3 border-b border-hairline flex items-center gap-2 bg-secondaryBackground/25">
        <button
          type="button"
          onClick={() => {
            setFilter('all');
            setPage(1);
          }}
          className={`px-3 h-8 text-xs font-medium rounded-lg transition-colors ${
            filter === 'all'
              ? 'bg-primary text-cream'
              : 'bg-cardBackground border border-hairline text-ink-secondary hover:bg-secondaryBackground'
          }`}
        >
          All
        </button>
        <button
          type="button"
          onClick={() => {
            setFilter('unread');
            setPage(1);
          }}
          className={`px-3 h-8 text-xs font-medium rounded-lg transition-colors tabular-nums ${
            filter === 'unread'
              ? 'bg-primary text-cream'
              : 'bg-cardBackground border border-hairline text-ink-secondary hover:bg-secondaryBackground'
          }`}
        >
          Unread {unreadCount > 0 && `(${unreadCount})`}
        </button>
        <button
          type="button"
          onClick={() => {
            setFilter('read');
            setPage(1);
          }}
          className={`px-3 h-8 text-xs font-medium rounded-lg transition-colors ${
            filter === 'read'
              ? 'bg-primary text-cream'
              : 'bg-cardBackground border border-hairline text-ink-secondary hover:bg-secondaryBackground'
          }`}
        >
          Read
        </button>
      </div>

      {/* Notifications List */}
      <div className="divide-y divide-hairline">
        {isLoading ? (
          <div className="p-6 space-y-3">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div key={idx} className="flex items-start gap-3 py-2">
                <AdminSkeletonBlock className="w-8 h-8 rounded-lg shrink-0" />
                <div className="flex-1 space-y-2">
                  <AdminSkeletonBlock className="h-4 w-48" />
                  <AdminSkeletonBlock className="h-3.5 w-full max-w-md" />
                </div>
              </div>
            ))}
          </div>
        ) : notifications.length === 0 ? (
          <div className="text-center py-12 px-6">
            <Bell className="w-8 h-8 text-ink-muted mx-auto mb-2.5 stroke-[1.5]" />
            <p className="text-sm text-mutedForeground">No notifications found</p>
          </div>
        ) : (
          <AnimatePresence>
            {notifications.map((notification) => {
              const Icon = ICON_MAP[notification.type] || Bell;
              const tagStyle = TAG_STYLE_MAP[notification.type] || TAG_STYLE_MAP.system;

              return (
                <motion.div
                  key={notification._id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18 }}
                  className={`p-4 md:px-6 hover:bg-secondaryBackground/45 transition-colors cursor-pointer ${
                    !notification.read ? 'bg-cream/20' : ''
                  }`}
                  onClick={() => handleNotificationClick(notification)}
                >
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg border border-hairline bg-canvas text-ink-secondary flex items-center justify-center shrink-0 mt-0.5">
                      <Icon className="w-4 h-4 stroke-[1.5]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h3
                              className={`text-sm font-medium ${
                                !notification.read ? 'text-ink' : 'text-ink-secondary'
                              }`}
                            >
                              {notification.title}
                            </h3>
                            {!notification.read && (
                              <span className="w-1.5 h-1.5 bg-burgundy rounded-full shrink-0" />
                            )}
                          </div>
                          <p className="text-sm text-mutedForeground mb-2">
                            {notification.message}
                          </p>
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`text-[11px] font-medium px-2 py-0.5 rounded-md ${tagStyle}`}
                            >
                              {FORMAT_TYPE_LABEL(notification.type)}
                            </span>
                            <span className="text-xs text-mutedForeground tabular-nums">
                              {new Date(notification.createdAt).toLocaleDateString('en-PK', {
                                month: 'short',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          </div>
                        </div>
                        <div
                          className="flex items-center gap-1 shrink-0"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleMarkRead(notification._id, notification.read);
                            }}
                            className="p-1.5 hover:bg-secondaryBackground rounded-lg transition-colors text-ink-secondary hover:text-ink"
                            title={notification.read ? 'Mark as unread' : 'Mark as read'}
                          >
                            {notification.read ? (
                              <Check className="w-4 h-4 text-mutedForeground" />
                            ) : (
                              <CheckCheck className="w-4 h-4 text-burgundy" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDelete(notification._id);
                            }}
                            className="p-1.5 hover:bg-red-50 rounded-lg transition-colors text-mutedForeground hover:text-red-700"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      {notification.link && (
                        <div className="mt-2 inline-flex items-center gap-1 text-xs text-burgundy hover:text-primaryHover font-medium">
                          <span>View details</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
      </div>

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="px-6 py-4 border-t border-hairline flex items-center justify-between">
          <p className="text-xs text-mutedForeground tabular-nums">
            Page {pagination.page} of {pagination.totalPages}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={pagination.page === 1}
              className="px-3 h-8 text-xs font-medium rounded-lg border border-hairline bg-cardBackground text-ink hover:bg-secondaryBackground disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <button
              type="button"
              onClick={() => setPage((p) => p + 1)}
              disabled={!pagination.hasMore}
              className="px-3 h-8 text-xs font-medium rounded-lg border border-hairline bg-cardBackground text-ink hover:bg-secondaryBackground disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
