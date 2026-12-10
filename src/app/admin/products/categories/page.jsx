"use client";

import React, { useState, useEffect } from "react";
import { FaTags, FaEdit, FaTrash, FaPlus, FaSearch, FaEye } from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";
import { useGetCategoriesQuery, useDeleteCategoryMutation, useUpdateCategoryMutation, useCreateCategoryMutation } from "@/redux/api/Categories";
import { FaTimes } from "react-icons/fa";
import { useSupabaseUpload } from "@/hooks/useSupabaseUpload";
import Swal from "sweetalert2";
import Pagination from "@/components/Pagination";
import useDebounce from "@/hooks/useDebounce";
import { AdminTableRowSkeletons } from "@/components/ui/Skeletons";
import {
  AdminPageHeader,
  AdminSurfaceCard,
  AdminInput,
  AdminSelect,
  AdminTextArea,
  AdminButton,
  AdminTable,
  AdminTableHeader,
  AdminTableBody,
  AdminTableHead,
  AdminTableRow,
  AdminTableCell,
} from "@/components/admin/AdminUi";

export default function CategoriesPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);

  // Debounce search input
  const debouncedSearch = useDebounce(search, 500);

  // RTK Query hooks
  const { data, isLoading, isError, error, refetch } = useGetCategoriesQuery({
    status: statusFilter === "all" ? undefined : statusFilter,
    search: debouncedSearch || undefined,
    page,
    limit: 10,
  });

  const [deleteCategory, { isLoading: isDeleting }] = useDeleteCategoryMutation();
  const [updateCategory, { isLoading: isUpdating }] = useUpdateCategoryMutation();
  const [createCategory, { isLoading: isCreating }] = useCreateCategoryMutation();

  // Supabase upload hook
  const { upload, deleteImage, loading: isUploading } = useSupabaseUpload();

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    image: "",
    parent: "",
    status: "active",
    order: 0,
  });

  const categories = data?.data?.categories || [];
  const pagination = data?.data?.pagination || {};

  // Page resets directly inside filter/search handlers

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-PK', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const handleDelete = async (category) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: `Do you want to delete "${category.name}"? This action cannot be undone!`,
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
          text: 'Please wait while we delete the category',
          allowOutsideClick: false,
          didOpen: () => {
            Swal.showLoading();
          }
        });

        // Delete category first
        await deleteCategory(category._id).unwrap();

        // Delete image from Supabase if it exists (only after successful category deletion)
        if (category.image) {
          await deleteImage(category.image);
        }

        refetch();

        // Show success message
        Swal.fire({
          title: 'Deleted!',
          text: 'Category has been deleted successfully.',
          icon: 'success',
          timer: 2000,
          showConfirmButton: false
        });
      } catch (err) {
        // Show error message
        Swal.fire({
          title: 'Error!',
          text: err?.data?.message || 'Failed to delete category. Please try again.',
          icon: 'error',
          confirmButtonText: 'OK'
        });
      }
    }
  };

  const handleToggleStatus = async (category) => {
    try {
      const newStatus = category.status === "active" ? "inactive" : "active";
      await updateCategory({ id: category._id, status: newStatus }).unwrap();
      refetch();
    } catch (err) {
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      image: "",
      parent: "",
      status: "active",
      order: 0,
    });
    setImagePreview(null);
    setSelectedImage(null);
  };

  const openAddModal = () => {
    resetForm();
    setEditingCategory(null);
    setShowAddModal(true);
  };

  const openEditModal = (category) => {
    setFormData({
      name: category.name,
      description: category.description || "",
      image: category.image || "",
      parent: category.parent?._id || "",
      status: category.status,
      order: category.order || 0,
    });
    setImagePreview(category.image || null);
    setSelectedImage(null);
    setEditingCategory(category);
    setShowAddModal(true);
  };

  const closeModal = () => {
    setShowAddModal(false);
    setEditingCategory(null);
    resetForm();
  };

  const handleInputChange = (e) => {
    const { name, value, files } = e.target;

    if (name === "image" && files && files[0]) {
      const file = files[0];
      setSelectedImage(file);

      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    } else {
      // For number inputs, ensure we store as number
      const finalValue = name === "order" && value !== "" ? parseInt(value, 10) || 0 : value;

      setFormData((prev) => ({
        ...prev,
        [name]: finalValue,
      }));
    }
  };

  const handleRemoveImage = () => {
    // If editing and has existing image, we'll keep it but clear the new selection
    if (editingCategory && formData.image) {
      // User wants to remove existing image
      setFormData((prev) => ({
        ...prev,
        image: "",
      }));
    }
    setImagePreview(null);
    setSelectedImage(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      let imageUrl = formData.image;

      // Upload new image if selected
      if (selectedImage) {
        const uploadedUrls = await upload(selectedImage);
        if (uploadedUrls.length > 0) {
          imageUrl = uploadedUrls[0];

          // Delete old image if editing and had a previous image
          if (editingCategory && editingCategory.image && editingCategory.image !== imageUrl) {
            await deleteImage(editingCategory.image);
          }
        } else {
          return;
        }
      } else if (editingCategory && !formData.image && editingCategory.image) {
        // Image was removed - delete from Supabase
        await deleteImage(editingCategory.image);
      }

      const submitData = {
        name: formData.name,
        description: formData.description || undefined,
        image: imageUrl || undefined,
        status: formData.status,
        parent: formData.parent || null,
        order: typeof formData.order === 'number' ? formData.order : (formData.order ? parseInt(formData.order, 10) || 0 : 0),
      };

      if (editingCategory) {
        // Update existing category
        await updateCategory({
          id: editingCategory._id,
          ...submitData,
        }).unwrap();
      } else {
        // Create new category
        await createCategory(submitData).unwrap();
      }
      closeModal();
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
        title="Product Categories"
        description="Organize collections, display order, and category status"
        actions={
          <AdminButton type="button" variant="primary" onClick={openAddModal}>
            <FaPlus className="w-3 h-3" />
            Add Category
          </AdminButton>
        }
      />

      {/* Filters and Search */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <FaSearch className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" />
          <AdminInput
            placeholder="Search categories"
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
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </AdminSelect>

        <div className="text-xs text-mutedForeground tabular-nums ml-auto">
          {pagination.totalItems || 0} categor{pagination.totalItems === 1 ? 'y' : 'ies'} found
        </div>
      </div>

      {/* Categories Table */}
      <AdminSurfaceCard className="overflow-hidden">
        <AdminTable>
          <AdminTableHeader>
            <AdminTableRow>
              <AdminTableHead>Category</AdminTableHead>
              <AdminTableHead>Description</AdminTableHead>
              <AdminTableHead>Parent</AdminTableHead>
              <AdminTableHead>Products</AdminTableHead>
              <AdminTableHead>Status</AdminTableHead>
              <AdminTableHead>Created</AdminTableHead>
              <AdminTableHead>Actions</AdminTableHead>
            </AdminTableRow>
          </AdminTableHeader>
          <AnimatePresence>
            <AdminTableBody>
              {isLoading ? (
                <AdminTableRowSkeletons rows={5} cols={7} />
              ) : isError ? (
                <AdminTableRow>
                  <AdminTableCell colSpan={7} className="text-center py-8 text-red-700">
                    {error?.data?.message || "Failed to load categories"}
                  </AdminTableCell>
                </AdminTableRow>
              ) : categories.length === 0 ? (
                <AdminTableRow>
                  <AdminTableCell colSpan={7} className="text-center py-10 text-mutedForeground">
                    No categories found
                  </AdminTableCell>
                </AdminTableRow>
              ) : (
                categories.map((category) => (
                  <AdminTableRow key={category._id}>
                    <AdminTableCell>
                      <div className="flex items-center gap-3">
                        {category.image ? (
                          <img
                            src={category.image}
                            alt={category.name}
                            className="w-11 h-11 object-cover rounded-lg border border-hairline"
                          />
                        ) : (
                          <div className="w-11 h-11 bg-surface-muted border border-hairline rounded-lg flex items-center justify-center">
                            <FaTags className="text-ink-muted w-4 h-4" />
                          </div>
                        )}
                        <div>
                          <p className="font-medium text-ink">{category.name}</p>
                          <p className="text-xs font-mono text-mutedForeground">/{category.slug}</p>
                        </div>
                      </div>
                    </AdminTableCell>
                    <AdminTableCell>
                      <p className="text-xs text-ink-secondary max-w-xs truncate">
                        {category.description}
                      </p>
                    </AdminTableCell>
                    <AdminTableCell>
                      {category.parent ? (
                        <span className="px-2.5 py-0.5 bg-cream/65 text-burgundy rounded-md text-xs font-medium">
                          {category.parent?.name || 'Unknown'}
                        </span>
                      ) : (
                        <span className="text-xs text-mutedForeground">Main Category</span>
                      )}
                    </AdminTableCell>
                    <AdminTableCell className="tabular-nums">
                      <span className="font-medium text-ink">{category.productsCount || 0}</span>
                      <span className="text-xs text-mutedForeground ml-1">pieces</span>
                    </AdminTableCell>
                    <AdminTableCell>
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(category)}
                        disabled={isUpdating}
                        className={`px-2.5 py-0.5 rounded-md text-xs font-medium transition-colors ${
                          category.status === 'active'
                            ? 'bg-emerald-100/80 text-emerald-900 hover:bg-emerald-200/80'
                            : 'bg-red-100/80 text-red-900 hover:bg-red-200/80'
                        } disabled:opacity-50`}
                      >
                        {category.status === 'active' ? 'Active' : 'Inactive'}
                      </button>
                    </AdminTableCell>
                    <AdminTableCell className="text-xs text-ink-secondary tabular-nums">
                      {formatDate(category.createdAt)}
                    </AdminTableCell>
                    <AdminTableCell>
                      <div className="flex gap-1.5 items-center">
                        <button
                          type="button"
                          className="p-1.5 rounded-lg text-ink-secondary hover:bg-cream/60 hover:text-burgundy transition-colors"
                          title="Edit Category"
                          onClick={() => openEditModal(category)}
                        >
                          <FaEdit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(category)}
                          disabled={isDeleting}
                          className="p-1.5 rounded-lg text-mutedForeground hover:bg-red-50 hover:text-red-700 transition-colors disabled:opacity-50"
                          title="Delete Category"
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

      {/* Add/Edit Category Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            className="bg-cardBackground border border-hairline rounded-xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto"
          >
            <div className="p-6">
              <div className="flex justify-between items-center pb-4 mb-4 border-b border-hairline">
                <h2 className="text-lg font-medium text-ink">
                  {editingCategory ? "Edit Category" : "Add New Category"}
                </h2>
                <button
                  type="button"
                  onClick={closeModal}
                  className="p-1.5 rounded-lg text-ink-muted hover:bg-secondaryBackground hover:text-ink transition-colors"
                  aria-label="Close modal"
                >
                  <FaTimes className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-ink-secondary mb-1.5">
                    Category Name *
                  </label>
                  <AdminInput
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="Enter category name"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-ink-secondary mb-1.5">
                    Description
                  </label>
                  <AdminTextArea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    placeholder="Enter category description"
                    rows={3}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-ink-secondary mb-1.5">
                    Category Image
                  </label>
                  {imagePreview ? (
                    <div className="relative mb-2">
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="w-full h-44 object-cover rounded-lg border border-hairline"
                      />
                      <button
                        type="button"
                        onClick={handleRemoveImage}
                        className="absolute top-2 right-2 bg-red-700 text-white rounded-full p-1.5 hover:bg-red-800 transition-colors"
                        title="Remove image"
                      >
                        <FaTimes className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : null}
                  <AdminInput
                    name="image"
                    type="file"
                    accept="image/*"
                    onChange={handleInputChange}
                    className="cursor-pointer py-1.5"
                    disabled={isUploading}
                  />
                  {isUploading && (
                    <p className="text-xs text-burgundy mt-1">Uploading image...</p>
                  )}
                  <p className="text-xs text-mutedForeground mt-1">
                    Upload an image for this category (optional)
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-medium text-ink-secondary mb-1.5">
                    Parent Category
                  </label>
                  <AdminSelect
                    name="parent"
                    value={formData.parent}
                    onChange={handleInputChange}
                  >
                    <option value="">No Parent (Main Category)</option>
                    {categories
                      .filter(cat => !editingCategory || cat._id !== editingCategory._id)
                      .filter(cat => !cat.parent)
                      .map((category) => (
                        <option key={category._id} value={category._id}>
                          {category.name}
                        </option>
                      ))
                    }
                  </AdminSelect>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-ink-secondary mb-1.5">
                      Status
                    </label>
                    <AdminSelect
                      name="status"
                      value={formData.status}
                      onChange={handleInputChange}
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </AdminSelect>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-ink-secondary mb-1.5">
                      Order
                    </label>
                    <AdminInput
                      name="order"
                      type="number"
                      value={formData.order}
                      onChange={handleInputChange}
                      placeholder="0"
                      min="0"
                    />
                  </div>
                </div>

                <div className="flex gap-3 pt-3 border-t border-hairline">
                  <AdminButton
                    type="submit"
                    variant="primary"
                    disabled={isCreating || isUpdating}
                    className="flex-1"
                  >
                    {isCreating || isUpdating ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-cream"></div>
                    ) : (
                      editingCategory ? "Update Category" : "Create Category"
                    )}
                  </AdminButton>
                  <AdminButton
                    type="button"
                    variant="secondary"
                    onClick={closeModal}
                  >
                    Cancel
                  </AdminButton>
                </div>
              </form>
            </div>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
}
