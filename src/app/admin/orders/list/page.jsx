"use client";

import React, { useState, useEffect } from "react";
import { FaEye, FaDownload, FaSearch, FaSpinner } from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";
import { useGetOrdersQuery } from "@/redux/api/Orders";
import useDebounce from "@/hooks/useDebounce";
import Swal from "sweetalert2";
import { useRouter } from "next/navigation";
import Pagination from "@/components/Pagination";
import useRefetchOnWindowFocus from "@/hooks/useRefetchOnWindowFocus";
import { AdminTableRowSkeletons } from "@/components/ui/Skeletons";
import {
  AdminPageHeader,
  AdminSurfaceCard,
  AdminInput,
  AdminSelect,
  AdminButton,
  AdminTable,
  AdminTableHeader,
  AdminTableBody,
  AdminTableHead,
  AdminTableRow,
  AdminTableCell,
} from "@/components/admin/AdminUi";

export default function OrdersListPage() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("pending");
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [page, setPage] = useState(1);
  const limit = 10;

  const debouncedSearch = useDebounce(search, 500);

  // Build query params for API
  const queryParams = {
    page,
    limit,
    ...(statusFilter !== "all" && { orderStatus: statusFilter }),
    ...(paymentFilter !== "all" && { paymentStatus: paymentFilter }),
  };

  const {
    data: ordersData,
    isLoading,
    isFetching,
    error,
    refetch,
  } = useGetOrdersQuery(queryParams);

  useRefetchOnWindowFocus(refetch);

  const [isExporting, setIsExporting] = useState(false);

  const orders = ordersData?.data?.orders || [];
  const pagination = ordersData?.data?.pagination || {
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: limit,
  };

  // Page resets directly inside filter/search handlers

  // Filter orders by search (client-side for orderNumber and customer info)
  const filteredOrders = orders.filter((order) => {
    if (!debouncedSearch) return true;

    const searchLower = debouncedSearch.toLowerCase();
    const orderNumber = order.orderNumber?.toLowerCase() || "";
    const customerName = order.user?.name?.toLowerCase() || "";
    const customerEmail = order.user?.email?.toLowerCase() || "";

    return (
      orderNumber.includes(searchLower) ||
      customerName.includes(searchLower) ||
      customerEmail.includes(searchLower)
    );
  });

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { bg: "bg-amber-100/80", text: "text-amber-900", label: "Pending" },
      processing: { bg: "bg-cream/80", text: "text-burgundy", label: "Processing" },
      shipped: { bg: "bg-stone-200/80", text: "text-stone-800", label: "Shipped" },
      delivered: { bg: "bg-emerald-100/80", text: "text-emerald-900", label: "Delivered" },
      cancelled: { bg: "bg-red-100/80", text: "text-red-900", label: "Cancelled" }
    };

    const config = statusConfig[status] || statusConfig.pending;
    return (
      <span className={`px-2.5 py-0.5 rounded-md text-xs font-medium ${config.bg} ${config.text}`}>
        {config.label}
      </span>
    );
  };

  const getPaymentStatusBadge = (status) => {
    const statusConfig = {
      pending: { bg: "bg-amber-100/80", text: "text-amber-900", label: "Pending" },
      paid: { bg: "bg-emerald-100/80", text: "text-emerald-900", label: "Paid" },
      failed: { bg: "bg-red-100/80", text: "text-red-900", label: "Failed" },
      refunded: { bg: "bg-secondaryBackground", text: "text-ink-secondary", label: "Refunded" }
    };

    const config = statusConfig[status] || statusConfig.pending;
    return (
      <span className={`px-2.5 py-0.5 rounded-md text-xs font-medium ${config.bg} ${config.text}`}>
        {config.label}
      </span>
    );
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-PK', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const convertToCSV = (orders) => {
    if (!orders || orders.length === 0) {
      return '';
    }

    // CSV Headers
    const headers = [
      'Order Number',
      'Order Date',
      'Customer Name',
      'Customer Email',
      'Order Status',
      'Payment Status',
      'Payment Method',
      'Items Count',
      'Subtotal (PKR)',
      'Shipping (PKR)',
      'Tax (PKR)',
      'Discount (PKR)',
      'Total (PKR)',
      'Shipping Full Name',
      'Shipping Email',
      'Shipping Phone',
      'Shipping Address',
      'City',
      'Postal Code'
    ];

    // CSV Rows
    const rows = orders.map(order => {
      const shippingAddress = order.shippingAddress || {};
      const items = order.items || [];
      const itemsList = items.map(item =>
        `${item.productName || 'N/A'} (${item.quantity || 0}x)`
      ).join('; ');

      const fullName = shippingAddress.firstName && shippingAddress.lastName
        ? `${shippingAddress.firstName} ${shippingAddress.lastName}`
        : (shippingAddress.firstName || shippingAddress.lastName || 'N/A');

      return [
        order.orderNumber || order._id || 'N/A',
        order.createdAt ? new Date(order.createdAt).toLocaleString('en-PK') : 'N/A',
        order.user?.name || 'Guest User',
        order.user?.email || 'No email',
        order.orderStatus || 'N/A',
        order.paymentStatus || 'N/A',
        order.paymentMethod || 'N/A',
        items.length,
        (order.subtotal || 0).toLocaleString('en-PK'),
        (order.shipping || 0).toLocaleString('en-PK'),
        (order.tax || 0).toLocaleString('en-PK'),
        (order.discount || 0).toLocaleString('en-PK'),
        (order.total || 0).toLocaleString('en-PK'),
        fullName,
        shippingAddress.email || 'N/A',
        shippingAddress.phone || 'N/A',
        shippingAddress.address || 'N/A',
        shippingAddress.city || 'N/A',
        shippingAddress.postalCode || 'N/A'
      ];
    });

    // Combine headers and rows
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => {
        // Escape commas and quotes in cell values
        const cellValue = String(cell).replace(/"/g, '""');
        return `"${cellValue}"`;
      }).join(','))
    ].join('\n');

    return csvContent;
  };

  const downloadCSV = (csvContent, filename) => {
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);

    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  const fetchOrdersForExport = async (startDate, endDate) => {
    try {
      const params = new URLSearchParams({
        limit: '10000', // Large limit to get all orders
        ...(startDate && { startDate }),
        ...(endDate && { endDate }),
      });

      const response = await fetch(`/api/orders?${params.toString()}`);
      const data = await response.json();

      if (data.success && data.data?.orders) {
        return data.data.orders;
      }
      return [];
    } catch (error) {
      console.error('Error fetching orders for export:', error);
      return [];
    }
  };

  const handleExportOrders = async () => {
    try {
      const { value: formValues } = await Swal.fire({
        title: 'Export Orders',
        html: `
          <div style="text-align: left; padding: 10px;">
            <label style="display: block; margin-bottom: 5px; font-weight: bold;">Start Date:</label>
            <input 
              id="swal-start-date" 
              type="date" 
              class="swal2-input" 
              placeholder="Select start date"
            />
            <label style="display: block; margin: 15px 0 5px 0; font-weight: bold;">End Date:</label>
            <input 
              id="swal-end-date" 
              type="date" 
              class="swal2-input" 
              placeholder="Select end date"
            />
            <p style="margin-top: 15px; font-size: 12px; color: #666;">
              Leave dates empty to export all orders
            </p>
          </div>
        `,
        focusConfirm: false,
        showCancelButton: true,
        confirmButtonText: 'Export CSV',
        cancelButtonText: 'Cancel',
        confirmButtonColor: '#10b981',
        cancelButtonColor: '#6b7280',
        preConfirm: () => {
          const startDate = document.getElementById('swal-start-date').value;
          const endDate = document.getElementById('swal-end-date').value;

          if (startDate && endDate && new Date(startDate) > new Date(endDate)) {
            Swal.showValidationMessage('Start date must be before end date');
            return false;
          }

          return {
            startDate: startDate || null,
            endDate: endDate || null
          };
        }
      });

      if (!formValues) {
        return; // User cancelled
      }

      setIsExporting(true);

      Swal.fire({
        title: 'Exporting...',
        text: 'Please wait while we prepare your export file',
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading();
        }
      });

      const orders = await fetchOrdersForExport(formValues.startDate, formValues.endDate);

      if (orders.length === 0) {
        Swal.fire({
          title: 'No Orders Found',
          text: 'No orders found for the selected date range',
          icon: 'info',
          confirmButtonColor: '#10b981',
        });
        setIsExporting(false);
        return;
      }

      const csvContent = convertToCSV(orders);
      const dateStr = formValues.startDate && formValues.endDate
        ? `${formValues.startDate}_to_${formValues.endDate}`
        : 'all_orders';
      const filename = `orders_export_${dateStr}_${new Date().toISOString().split('T')[0]}.csv`;

      downloadCSV(csvContent, filename);

      Swal.fire({
        title: 'Exported!',
        text: `${orders.length} order(s) exported successfully`,
        icon: 'success',
        timer: 2000,
        showConfirmButton: false,
      });

      setIsExporting(false);
    } catch (error) {
      console.error('Export error:', error);
      Swal.fire({
        title: 'Export Failed',
        text: error?.message || 'Failed to export orders. Please try again.',
        icon: 'error',
        confirmButtonColor: '#10b981',
      });
      setIsExporting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-6"
    >
      <AdminPageHeader
        kicker="Fulfillment"
        title="Orders Management"
        description="Track customer orders, open-parcel dispatches, and payment status"
        actions={
          <AdminButton
            type="button"
            variant="secondary"
            onClick={handleExportOrders}
            disabled={isLoading || isExporting}
          >
            {isExporting ? (
              <>
                <FaSpinner className="animate-spin" />
                Exporting...
              </>
            ) : (
              <>
                <FaDownload />
                Export CSV
              </>
            )}
          </AdminButton>
        }
      />

      {/* Filters and Search */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <FaSearch className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" />
          <AdminInput
            placeholder="Search by order ID or customer"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="pl-9"
          />
        </div>

        <AdminSelect
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          className="w-44"
        >
          <option value="all">All Status</option>
          <option value="pending">Pending</option>
          <option value="processing">Processing</option>
          <option value="shipped">Shipped</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
        </AdminSelect>

        <AdminSelect
          value={paymentFilter}
          onChange={(e) => { setPaymentFilter(e.target.value); setPage(1); }}
          className="w-44"
        >
          <option value="all">All Payments</option>
          <option value="pending">Pending</option>
          <option value="paid">Paid</option>
          <option value="failed">Failed</option>
          <option value="refunded">Refunded</option>
        </AdminSelect>

        <div className="text-xs text-mutedForeground tabular-nums ml-auto">
          {pagination.totalItems} order{pagination.totalItems === 1 ? '' : 's'} found
          {isFetching && (
            <FaSpinner className="inline-block ml-2 animate-spin" />
          )}
        </div>
      </div>

      {/* Orders Table */}
      <AdminSurfaceCard className="overflow-hidden">
        <AdminTable>
          <AdminTableHeader>
            <AdminTableRow>
              <AdminTableHead>Order ID</AdminTableHead>
              <AdminTableHead>Customer</AdminTableHead>
              <AdminTableHead>Items</AdminTableHead>
              <AdminTableHead>Total</AdminTableHead>
              <AdminTableHead>Order Status</AdminTableHead>
              <AdminTableHead>Payment Status</AdminTableHead>
              <AdminTableHead>Date</AdminTableHead>
              <AdminTableHead>Actions</AdminTableHead>
            </AdminTableRow>
          </AdminTableHeader>
          <AnimatePresence>
            <AdminTableBody>
              {isLoading ? (
                <AdminTableRowSkeletons rows={6} cols={8} />
              ) : filteredOrders.length === 0 ? (
                <AdminTableRow>
                  <AdminTableCell colSpan={8} className="text-center py-10 text-mutedForeground">
                    No orders found
                  </AdminTableCell>
                </AdminTableRow>
              ) : (
                filteredOrders.map((order) => (
                  <AdminTableRow key={order._id || order.id}>
                    <AdminTableCell>
                      <div className="font-mono text-xs font-medium text-ink">
                        {order.orderNumber || order._id}
                      </div>
                    </AdminTableCell>
                    <AdminTableCell>
                      <div>
                        <p className="font-medium text-ink">
                          {order.user?.name || "Guest User"}
                        </p>
                        <p className="text-xs text-mutedForeground">
                          {order.user?.email || "No email"}
                        </p>
                      </div>
                    </AdminTableCell>
                    <AdminTableCell className="tabular-nums text-ink-secondary">
                      {order.items?.length || 0} item{(order.items?.length || 0) !== 1 ? 's' : ''}
                    </AdminTableCell>
                    <AdminTableCell className="font-medium tabular-nums text-ink">
                      ₨{(order.total || 0).toLocaleString('en-PK')}
                    </AdminTableCell>
                    <AdminTableCell>
                      {getStatusBadge(order.orderStatus)}
                    </AdminTableCell>
                    <AdminTableCell>
                      {getPaymentStatusBadge(order.paymentStatus)}
                    </AdminTableCell>
                    <AdminTableCell className="text-xs text-ink-secondary tabular-nums">
                      {formatDate(order.createdAt)}
                    </AdminTableCell>
                    <AdminTableCell>
                      <button
                        type="button"
                        onClick={() => router.push(`/admin/orders/${order._id}`)}
                        className="bg-primary text-cream px-3 py-1.5 rounded-lg hover:bg-primaryHover transition-colors inline-flex items-center gap-1.5 text-xs font-medium"
                      >
                        <FaEye className="w-3 h-3" />
                        <span>View</span>
                      </button>
                    </AdminTableCell>
                  </AdminTableRow>
                ))
              )}
            </AdminTableBody>
          </AnimatePresence>
        </AdminTable>
      </AdminSurfaceCard>

      {/* Pagination */}
      {!isLoading && filteredOrders.length > 0 && (
        <Pagination
          currentPage={pagination.currentPage}
          totalPages={pagination.totalPages}
          totalItems={pagination.totalItems}
          itemsPerPage={pagination.itemsPerPage}
          onPageChange={(newPage) => {
            setPage(newPage);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}
    </motion.div>
  );
}
