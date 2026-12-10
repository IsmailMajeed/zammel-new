"use client";

import React, { useState, useEffect } from "react";
import { GoLink } from "react-icons/go";
import { FaBox, FaEdit, FaTrash, FaEye, FaPlus, FaSearch } from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useGetProductsQuery, useDeleteProductMutation, useUpdateProductMutation } from "@/redux/api/Products";
import Swal from "sweetalert2";
import { useSupabaseUpload } from "@/hooks/useSupabaseUpload";
import Pagination from "@/components/Pagination";
import useDebounce from "@/hooks/useDebounce";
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

export default function ProductsListPage() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);

  // Debounce search input
  const debouncedSearch = useDebounce(search, 500);

  // RTK Query hooks
  const { data, isLoading, isError, error, refetch } = useGetProductsQuery({
    status: filter === "all" ? undefined : filter,
    search: debouncedSearch || undefined,
    page,
    limit: 10,
  });

  const [deleteProduct, { isLoading: isDeleting }] = useDeleteProductMutation();
  const [updateProduct, { isLoading: isUpdating }] = useUpdateProductMutation();

  // Supabase upload hook for deleting images
  const { deleteImage } = useSupabaseUpload();

  const products = data?.data?.products || [];
  const pagination = data?.data?.pagination || {};

  // Page resets directly inside filter/search handlers

  // Helper function to get first available image from product variants
  const getFirstProductImage = (product) => {
    if (product.variants && product.variants.length > 0) {
      for (const variant of product.variants) {
        if (variant.images && variant.images.length > 0) {
          return variant.images[0];
        }
      }
    }
    return null;
  };

  // Helper function to calculate discounted price range
  const getDiscountedPriceRange = (product) => {
    if (!product.variants || product.variants.length === 0) {
      return { min: null, max: null, hasDiscount: false };
    }

    const discountedPrices = product.variants
      .map((variant) => {
        const price = parseFloat(variant.price) || 0;
        const discount = parseFloat(variant.discount) || 0;
        if (price > 0 && discount > 0) {
          return Math.round(price * (1 - discount / 100));
        }
        return null;
      })
      .filter((price) => price !== null);

    if (discountedPrices.length === 0) {
      return { min: null, max: null, hasDiscount: false };
    }

    const min = Math.min(...discountedPrices);
    const max = Math.max(...discountedPrices);

    return { min, max, hasDiscount: true };
  };

  const handleDelete = async (product) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: `Do you want to delete "${product.name}"? This action cannot be undone!`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'Cancel',
      reverseButtons: true
    });

    if (result.isConfirmed) {
      try {
        // Show loading
        Swal.fire({
          title: 'Deleting...',
          text: 'Please wait while we delete the product',
          allowOutsideClick: false,
          didOpen: () => {
            Swal.showLoading();
          }
        });

        // Delete all variant images from Supabase first
        if (product.variants && product.variants.length > 0) {
          for (const variant of product.variants) {
            if (variant.images && variant.images.length > 0) {
              for (const imageUrl of variant.images) {
                if (imageUrl && imageUrl.includes('supabase')) {
                  await deleteImage(imageUrl);
                }
              }
            }
          }
        }

        // Delete product
        await deleteProduct(product._id).unwrap();

        refetch();

        // Show success message
        Swal.fire({
          title: 'Deleted!',
          text: 'Product has been deleted successfully.',
          icon: 'success',
          timer: 2000,
          showConfirmButton: false
        });
      } catch (err) {
        // Show error message
        Swal.fire({
          title: 'Error!',
          text: err?.data?.message || 'Failed to delete product. Please try again.',
          icon: 'error',
          confirmButtonText: 'OK'
        });
      }
    }
  };

  const handleToggleStatus = async (product) => {
    try {
      const newStatus = product.status === "active" ? "inactive" : "active";
      await updateProduct({ id: product._id, status: newStatus }).unwrap();
      refetch();
    } catch (err) {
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
        kicker="Catalog"
        title="Products"
        description="Manage Zammel pieces, variants, pricing, and stock levels"
        actions={
          <Link href="/admin/products/add">
            <AdminButton type="button" variant="primary">
              <FaPlus className="w-3 h-3" />
              Add Product
            </AdminButton>
          </Link>
        }
      />

      {/* Filters and Search */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <FaSearch className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" />
          <AdminInput
            placeholder="Search products"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="w-full pl-9"
          />
        </div>
        <AdminSelect
          value={filter}
          onChange={(e) => { setFilter(e.target.value); setPage(1); }}
          className="w-44"
        >
          <option value="all">All Products</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </AdminSelect>
        <div className="text-xs text-mutedForeground tabular-nums ml-auto">
          {pagination.totalItems || 0} product{pagination.totalItems === 1 ? '' : 's'} found
        </div>
      </div>

      {/* Products Table */}
      <AdminSurfaceCard className="overflow-hidden">
        <AdminTable>
          <AdminTableHeader>
            <AdminTableRow>
              <AdminTableHead>Image</AdminTableHead>
              <AdminTableHead>Product</AdminTableHead>
              <AdminTableHead>SKU</AdminTableHead>
              <AdminTableHead>Category</AdminTableHead>
              <AdminTableHead>Price</AdminTableHead>
              <AdminTableHead>Stock</AdminTableHead>
              <AdminTableHead>Status</AdminTableHead>
              <AdminTableHead>Actions</AdminTableHead>
            </AdminTableRow>
          </AdminTableHeader>
          <AnimatePresence>
            <AdminTableBody>
              {isLoading ? (
                <AdminTableRowSkeletons rows={6} cols={8} />
              ) : isError ? (
                <AdminTableRow>
                  <AdminTableCell colSpan={8} className="text-center py-8 text-red-700">
                    {error?.data?.message || "Failed to load products"}
                  </AdminTableCell>
                </AdminTableRow>
              ) : products.length === 0 ? (
                <AdminTableRow>
                  <AdminTableCell colSpan={8} className="text-center py-10 text-mutedForeground">
                    No products found
                  </AdminTableCell>
                </AdminTableRow>
              ) : (
                products.map((product) => (
                  <AdminTableRow key={product.id}>
                    <AdminTableCell>
                      {getFirstProductImage(product) ? (
                        <img
                          src={getFirstProductImage(product)}
                          alt={product.name}
                          className="w-12 h-12 object-cover rounded-lg border border-hairline"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.style.display = 'none';
                            if (e.target.nextSibling) {
                              e.target.nextSibling.style.display = 'flex';
                            }
                          }}
                        />
                      ) : null}
                      <div
                        className={`w-12 h-12 bg-surface-muted rounded-lg border border-hairline items-center justify-center ${getFirstProductImage(product) ? 'hidden' : 'flex'}`}
                      >
                        <FaBox className="text-ink-muted w-4 h-4" />
                      </div>
                    </AdminTableCell>
                    <AdminTableCell>
                      <div>
                        <p className="font-medium text-ink">{product.name}</p>
                        <p className="text-xs text-mutedForeground tabular-nums">
                          Added {new Date(product.createdAt).toLocaleDateString('en-PK')}
                        </p>
                      </div>
                    </AdminTableCell>
                    <AdminTableCell className="font-mono text-xs text-ink-secondary">
                      {product.variants?.[0]?.sku || 'N/A'}
                    </AdminTableCell>
                    <AdminTableCell>
                      <span className="px-2.5 py-0.5 bg-cream/65 text-burgundy rounded-md text-xs font-medium">
                        {product.category?.name || 'N/A'}
                      </span>
                    </AdminTableCell>
                    <AdminTableCell>
                      <div className="flex flex-col gap-0.5 tabular-nums">
                        <div className="font-medium text-ink">
                          ₨{Math.round(product.priceRange?.min || 0).toLocaleString()}
                          {product.priceRange?.min !== product.priceRange?.max && (
                            <> - ₨{Math.round(product.priceRange?.max || 0).toLocaleString()}</>
                          )}
                        </div>
                        {(() => {
                          const discountedRange = getDiscountedPriceRange(product);
                          if (discountedRange.hasDiscount) {
                            return (
                              <div className="text-xs">
                                <span className="text-emerald-800 font-medium">
                                  ₨{Math.round(discountedRange.min).toLocaleString()}
                                  {discountedRange.min !== discountedRange.max && (
                                    <> - ₨{Math.round(discountedRange.max).toLocaleString()}</>
                                  )}
                                </span>
                                <span className="text-mutedForeground ml-1">(Discounted)</span>
                              </div>
                            );
                          }
                          return null;
                        })()}
                      </div>
                    </AdminTableCell>
                    <AdminTableCell>
                      <span className={`px-2.5 py-0.5 rounded-md text-xs font-medium whitespace-nowrap tabular-nums ${
                        product.totalStock > 10
                          ? 'bg-emerald-100/80 text-emerald-900'
                          : product.totalStock > 0
                            ? 'bg-amber-100/80 text-amber-900'
                            : 'bg-red-100/80 text-red-900'
                      }`}>
                        {product.totalStock || 0} units
                      </span>
                    </AdminTableCell>
                    <AdminTableCell>
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(product)}
                        disabled={isUpdating}
                        className={`px-2.5 py-0.5 rounded-md text-xs font-medium transition-colors ${
                          product.status === 'active'
                            ? 'bg-emerald-100/80 text-emerald-900 hover:bg-emerald-200/80'
                            : 'bg-red-100/80 text-red-900 hover:bg-red-200/80'
                        } disabled:opacity-50`}
                      >
                        {product.status === 'active' ? 'Active' : 'Inactive'}
                      </button>
                    </AdminTableCell>
                    <AdminTableCell>
                      <div className="flex gap-1.5 items-center">
                        <Link
                          href={`/admin/products/edit/${product._id}`}
                          className="p-1.5 rounded-lg text-ink-secondary hover:bg-cream/60 hover:text-burgundy transition-colors"
                          title="Edit Product"
                        >
                          <FaEdit className="w-3.5 h-3.5" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(product)}
                          disabled={isDeleting}
                          className="p-1.5 rounded-lg text-mutedForeground hover:bg-red-50 hover:text-red-700 transition-colors disabled:opacity-50"
                          title="Delete Product"
                        >
                          <FaTrash className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </AdminTableCell>
                  </AdminTableRow>
                ))
              )}
            </AdminTableBody>
          </AnimatePresence>
        </AdminTable>
      </AdminSurfaceCard>

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <Pagination
          currentPage={pagination.currentPage || 1}
          totalPages={pagination.totalPages || 1}
          totalItems={pagination.totalItems || 0}
          itemsPerPage={pagination.itemsPerPage || 10}
          onPageChange={setPage}
          showJumpTo={true}
        />
      )}
    </motion.div>
  );
}
