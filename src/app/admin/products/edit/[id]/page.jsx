"use client";

import React, { useState } from "react";
import { FaSave, FaArrowLeft, FaPlus, FaTrash } from "react-icons/fa";
import { motion } from "framer-motion";
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
import { useUpdateProductMutation, useGetProductByIdQuery } from "@/redux/api/Products";
import { useGetCategoriesQuery } from "@/redux/api/Categories";
import { useSupabaseUpload } from "@/hooks/useSupabaseUpload";
import { AdminCardListSkeleton } from "@/components/ui/Skeletons";
import { AdminInput, AdminSelect, AdminTextArea, AdminButton } from "@/components/admin/AdminUi";

const Input = AdminInput;
const TextArea = AdminTextArea;
const Button = AdminButton;

export default function EditProductPage() {
  const params = useParams();
  const productId = params?.id;

  const { data: productData, isLoading: isLoadingProduct, error: productError } = useGetProductByIdQuery(productId);
  const { data: categoriesData } = useGetCategoriesQuery({ status: "active", limit: 1000 });

  const categories = categoriesData?.data?.categories || categoriesData?.data || [];
  const product = productData?.data;

  if (isLoadingProduct) {
    return <AdminCardListSkeleton rows={6} />;
  }

  if (productError || !product) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <p className="text-red-500 mb-4">Product not found</p>
        <Link href="/admin/products/list">
          <Button className="bg-primary text-white">Back to Products</Button>
        </Link>
      </div>
    );
  }

  return (
    <EditProductForm
      key={product._id || productId}
      product={product}
      productId={productId}
      categories={categories}
      isLoadingProduct={isLoadingProduct}
    />
  );
}

function EditProductForm({ product, productId, categories, isLoadingProduct }) {
  const router = useRouter();
  const { upload, deleteImage, loading: isUploading } = useSupabaseUpload();
  const [updateProduct, { isLoading: isUpdating }] = useUpdateProductMutation();

  const [formData, setFormData] = useState(() => ({
    name: product.name || "",
    description: product.description || "",
    category: product.category?._id || product.category || "",
    status: product.status || "active",
    featured: product.featured || false,
    tags: product.tags?.join(", ") || "",
    fabric: product.fabric || "",
    gsm: product.gsm ? product.gsm.toString() : "",
    fit: product.fit || "",
    careInstructions: Array.isArray(product.careInstructions) ? product.careInstructions.join("\n") : "",
  }));

  const [variants, setVariants] = useState(() => {
    if (product.variants && product.variants.length > 0) {
      return product.variants.map((v) => {
        const price = parseFloat(v.price) || 0;
        const discount = parseFloat(v.discount) || 0;
        const discountedPrice = price > 0 && discount > 0
          ? Math.round(price * (1 - discount / 100)).toString()
          : price > 0 ? Math.round(price).toString() : "";

        return {
          color: v.color || "",
          colorCode: v.colorCode || "",
          size: v.size || "",
          price: price.toString(),
          quantity: v.quantity?.toString() || "",
          sku: v.sku || "",
          images: v.images || [],
          discount: discount,
          discountedPrice: discountedPrice,
        };
      });
    }
    return [
      {
        color: "",
        colorCode: "",
        size: "",
        price: "",
        quantity: "",
        sku: "",
        images: [],
        discount: 0,
        discountedPrice: "",
      },
    ];
  });

  const [sizeChartRows, setSizeChartRows] = useState(() => {
    if (Array.isArray(product.sizeChart) && product.sizeChart.length > 0) {
      return product.sizeChart.map((row) => ({
        size: row.size || "",
        chest: row.chest || "",
        length: row.length || "",
        sleeve: row.sleeve || "",
      }));
    }
    return [{ size: "", chest: "", length: "", sleeve: "" }];
  });

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleVariantChange = (index, field, value) => {
    const newVariants = [...variants];
    newVariants[index][field] = value;

    // Auto-calculate discounted price when discount changes
    if (field === "discount") {
      const discountValue = parseFloat(value) || 0;
      const priceValue = parseFloat(newVariants[index].price) || 0;
      if (priceValue > 0) {
        const calculatedDiscountedPrice = priceValue * (1 - discountValue / 100);
        newVariants[index].discountedPrice = Math.round(calculatedDiscountedPrice).toString();
      }
    }

    // Auto-calculate discount when discounted price changes
    if (field === "discountedPrice") {
      const discountedPriceValue = parseFloat(value) || 0;
      const priceValue = parseFloat(newVariants[index].price) || 0;
      if (priceValue > 0 && discountedPriceValue >= 0) {
        const calculatedDiscount = ((priceValue - discountedPriceValue) / priceValue) * 100;
        newVariants[index].discount = Math.max(0, Math.min(100, calculatedDiscount)).toFixed(2);
      }
    }

    // Auto-calculate discounted price when price changes (if discount exists)
    if (field === "price") {
      const priceValue = parseFloat(value) || 0;
      const discountValue = parseFloat(newVariants[index].discount) || 0;
      if (priceValue > 0 && discountValue > 0) {
        const calculatedDiscountedPrice = priceValue * (1 - discountValue / 100);
        newVariants[index].discountedPrice = Math.round(calculatedDiscountedPrice).toString();
      } else if (priceValue > 0) {
        newVariants[index].discountedPrice = Math.round(priceValue).toString();
      }
    }

    setVariants(newVariants);
  };

  const handleSizeChartChange = (index, field, value) => {
    setSizeChartRows(prev => {
      const updated = [...prev];
      updated[index] = {
        ...updated[index],
        [field]: value
      };
      return updated;
    });
  };

  const addSizeChartRow = () => {
    setSizeChartRows(prev => [...prev, { size: "", chest: "", length: "", sleeve: "" }]);
  };

  const removeSizeChartRow = (index) => {
    setSizeChartRows(prev => {
      if (prev.length === 1) return prev;
      return prev.filter((_, i) => i !== index);
    });
  };

  const addVariant = () => {
    setVariants([
      ...variants,
      {
        color: "",
        colorCode: "",
        size: "",
        price: "",
        quantity: "",
        sku: "",
        images: [],
        discount: 0,
        discountedPrice: "",
      },
    ]);
  };

  const removeVariant = (index) => {
    if (variants.length > 1) {
      // Delete images from Supabase before removing variant
      const variantToRemove = variants[index];
      if (variantToRemove.images && variantToRemove.images.length > 0) {
        variantToRemove.images.forEach(async (imageUrl) => {
          if (imageUrl && imageUrl.includes('supabase')) {
            await deleteImage(imageUrl);
          }
        });
      }
      setVariants(variants.filter((_, i) => i !== index));
    }
  };

  const handleImageUpload = async (index, e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    try {
      // Upload images to Supabase
      const uploadedUrls = await upload(files);
      if (uploadedUrls.length > 0) {
        handleVariantChange(index, "images", [...variants[index].images, ...uploadedUrls]);
      }
    } catch (error) {
      console.error("Upload error:", error);
    }
  };

  const handleRemoveVariantImage = async (variantIndex, imageIndex, imageUrl) => {
    // Delete from Supabase if it's a Supabase URL
    if (imageUrl && imageUrl.includes('supabase')) {
      await deleteImage(imageUrl);
    }

    // Remove from local state
    const newImages = variants[variantIndex].images.filter((_, i) => i !== imageIndex);
    handleVariantChange(variantIndex, "images", newImages);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate variants
    for (const variant of variants) {
      if (!variant.color || !variant.size || !variant.price || !variant.quantity || !variant.sku) {
        return;
      }
    }

    try {
      // Parse tags from comma-separated string
      const tagsArray = formData.tags
        ? formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0)
        : [];

      const careInstructionsArray = formData.careInstructions
        ? formData.careInstructions
          .split('\n')
          .map(instruction => instruction.trim())
          .filter(instruction => instruction.length > 0)
        : [];

      const sizeChartPayload = sizeChartRows
        .map(row => ({
          size: row.size.trim(),
          chest: row.chest.trim(),
          length: row.length.trim(),
          sleeve: row.sleeve.trim(),
        }))
        .filter(row => row.size && (row.chest || row.length || row.sleeve));

      const parsedGsm = Number(formData.gsm);

      const productData = {
        name: formData.name,
        description: formData.description,
        category: formData.category,
        status: formData.status,
        featured: formData.featured,
        tags: tagsArray,
        fabric: formData.fabric || undefined,
        gsm: Number.isFinite(parsedGsm) && parsedGsm > 0 ? parsedGsm : undefined,
        fit: formData.fit || undefined,
        careInstructions: careInstructionsArray,
        sizeChart: sizeChartPayload,
        variants: variants.map((v) => ({
          color: v.color,
          colorCode: v.colorCode || undefined,
          size: v.size,
          price: parseFloat(v.price),
          quantity: parseInt(v.quantity),
          sku: v.sku,
          images: v.images || [],
          discount: parseFloat(v.discount) || 0,
        })),
      };

      await updateProduct({ id: productId, ...productData }).unwrap();
      router.push("/admin/products/list");
    } catch (err) {
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      <div className="flex items-center gap-3.5 border-b border-hairline pb-5">
        <Link
          href="/admin/products/list"
          className="h-9 w-9 inline-flex items-center justify-center rounded-lg border border-hairline bg-cardBackground text-ink hover:bg-secondaryBackground transition-colors"
          aria-label="Back to products"
        >
          <FaArrowLeft className="w-3.5 h-3.5" />
        </Link>
        <div>
          <p className="spec-label text-burgundy mb-0.5">Catalog</p>
          <h1 className="text-2xl font-medium tracking-[-0.02em] text-ink">
            Edit Product
          </h1>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Product Information */}
        <div className="bg-cardBackground border border-hairline p-6 rounded-xl">
          <h2 className="text-base font-medium text-ink mb-4">Product Information</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-cardForeground mb-2">
                Product Name *
              </label>
              <Input
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="Enter product name"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-cardForeground mb-2">
                Description *
              </label>
              <TextArea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Enter product description"
                rows={4}
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-cardForeground mb-2">
                  Fabric Composition
                </label>
                <Input
                  name="fabric"
                  value={formData.fabric}
                  onChange={handleInputChange}
                  placeholder="e.g. 80% cotton / 20% polyester"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-cardForeground mb-2">
                  Fabric Weight (GSM)
                </label>
                <Input
                  type="number"
                  min="0"
                  name="gsm"
                  value={formData.gsm}
                  onChange={handleInputChange}
                  placeholder="e.g. 320"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-cardForeground mb-2">
                  Fit Note
                </label>
                <Input
                  name="fit"
                  value={formData.fit}
                  onChange={handleInputChange}
                  placeholder="e.g. Relaxed, true-to-size"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-cardForeground mb-2">
                Care Instructions
              </label>
              <TextArea
                name="careInstructions"
                value={formData.careInstructions}
                onChange={handleInputChange}
                placeholder="Add one care instruction per line"
                rows={4}
              />
              <p className="text-xs text-mutedForeground mt-1">
                Leave blank to use default messaging on the storefront.
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-cardForeground mb-2">
                Tags
              </label>
              <Input
                name="tags"
                value={formData.tags}
                onChange={handleInputChange}
                placeholder="Enter tags separated by commas (e.g., new, sale, popular)"
              />
              <p className="text-xs text-mutedForeground mt-1">
                Separate multiple tags with commas
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-cardForeground mb-2">
                  Category *
                </label>
                <AdminSelect
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  placeholder="Select category"
                  required
                >
                  <option value="">Select category</option>
                  {categories?.length > 0 && categories?.map((category) => (
                    <option key={category?._id} value={category?._id}>
                      {category?.name}
                    </option>
                  ))}
                  {categories?.length === 0 && (
                    <option value="">No categories found</option>
                  )}
                </AdminSelect>
              </div>

              <div>
                <label className="block text-sm font-medium text-cardForeground mb-2">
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

              <div className="flex items-center pt-8">
                <input
                  type="checkbox"
                  name="featured"
                  checked={formData.featured}
                  onChange={handleInputChange}
                  className="mr-2 h-4 w-4"
                />
                <label className="text-sm font-medium text-cardForeground">
                  Featured Product
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Size Chart Section */}
        <div className="bg-cardBackground border border-hairline p-6 rounded-xl">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-base font-medium text-ink">Size Chart (optional)</h2>
            <AdminButton
              type="button"
              variant="cream"
              onClick={addSizeChartRow}
              className="px-3"
            >
              <FaPlus className="w-3 h-3" /> Add Row
            </AdminButton>
          </div>

          <div className="space-y-3">
            {sizeChartRows.map((row, index) => (
              <div key={index} className="grid grid-cols-2 md:grid-cols-5 gap-3 items-end border border-hairline p-3 rounded-lg bg-canvas/40">
                <div>
                  <label className="block text-xs font-medium text-ink-secondary mb-1">
                    Size
                  </label>
                  <Input
                    value={row.size}
                    onChange={(e) => handleSizeChartChange(index, "size", e.target.value)}
                    placeholder="e.g. M"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-ink-secondary mb-1">
                    Chest
                  </label>
                  <Input
                    value={row.chest}
                    onChange={(e) => handleSizeChartChange(index, "chest", e.target.value)}
                    placeholder='e.g. 21"'
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-ink-secondary mb-1">
                    Length
                  </label>
                  <Input
                    value={row.length}
                    onChange={(e) => handleSizeChartChange(index, "length", e.target.value)}
                    placeholder='e.g. 28"'
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-ink-secondary mb-1">
                    Sleeve
                  </label>
                  <Input
                    value={row.sleeve}
                    onChange={(e) => handleSizeChartChange(index, "sleeve", e.target.value)}
                    placeholder='e.g. 25"'
                  />
                </div>
                <div className="flex items-center justify-end">
                  {sizeChartRows.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeSizeChartRow(index)}
                      className="text-red-700 hover:text-red-800 flex items-center gap-1 text-xs font-medium"
                    >
                      <FaTrash className="w-3 h-3" /> Remove
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
          <p className="text-xs text-mutedForeground mt-4">
            Add at least the sizes you produce. If left empty, the storefront will fallback to the default size reference.
          </p>
        </div>

        {/* Variants Section */}
        <div className="bg-cardBackground border border-hairline p-6 rounded-xl">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold">Product Variants</h2>
            <Button
              type="button"
              onClick={addVariant}
              className="bg-primary text-cream hover:bg-primaryHover px-3 py-2 flex items-center gap-2"
            >
              <FaPlus /> Add Variant
            </Button>
          </div>

          {variants.map((variant, index) => (
            <div key={index} className="border border-hairline bg-canvas/35 rounded-xl p-5 mb-4 relative">
              {variants.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeVariant(index)}
                  className="absolute top-3 right-3 p-1.5 rounded-lg text-mutedForeground hover:bg-red-50 hover:text-red-700 transition-colors"
                >
                  <FaTrash className="w-3.5 h-3.5" />
                </button>
              )}

              <h3 className="font-medium mb-3">Variant {index + 1}</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-cardForeground mb-2">
                    Color *
                  </label>
                  <Input
                    value={variant.color}
                    onChange={(e) => handleVariantChange(index, "color", e.target.value)}
                    placeholder="e.g. Red, Blue"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-cardForeground mb-2">
                    Color Code (Hex)
                  </label>
                  <Input
                    type="color"
                    value={variant.colorCode}
                    onChange={(e) => handleVariantChange(index, "colorCode", e.target.value)}
                    className="h-10"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-cardForeground mb-2">
                    Size *
                  </label>
                  <Input
                    value={variant.size}
                    onChange={(e) => handleVariantChange(index, "size", e.target.value)}
                    placeholder="e.g. S, M, L, XL"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-cardForeground mb-2">
                    Price *
                  </label>
                  <Input
                    type="number"
                    step="0.01"
                    value={variant.price}
                    onChange={(e) => handleVariantChange(index, "price", e.target.value)}
                    placeholder="0.00"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-cardForeground mb-2">
                    Quantity *
                  </label>
                  <Input
                    type="number"
                    value={variant.quantity}
                    onChange={(e) => handleVariantChange(index, "quantity", e.target.value)}
                    placeholder="0"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-cardForeground mb-2">
                    SKU *
                  </label>
                  <Input
                    value={variant.sku}
                    onChange={(e) => handleVariantChange(index, "sku", e.target.value)}
                    placeholder="Product SKU"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-cardForeground mb-2">
                    Discount (%)
                  </label>
                  <Input
                    type="number"
                    step="0.01"
                    min="0"
                    max="100"
                    value={variant.discount}
                    onChange={(e) => handleVariantChange(index, "discount", e.target.value)}
                    placeholder="0.00"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-cardForeground mb-2">
                    Price After Discount
                  </label>
                  <Input
                    type="number"
                    step="0.01"
                    min="0"
                    value={variant.discountedPrice}
                    onChange={(e) => handleVariantChange(index, "discountedPrice", e.target.value)}
                    placeholder="0.00"
                  />
                  <p className="text-xs text-mutedForeground mt-1">
                    Auto-calculated from discount
                  </p>
                </div>
              </div>

              {/* Images for this variant */}
              <div className="mt-4">
                <label className="block text-xs font-medium text-ink-secondary mb-2">
                  Images for {variant.color || "this variant"}
                </label>
                <div className="border border-dashed border-hairline-strong rounded-lg p-4 bg-canvas/40">
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={(e) => handleImageUpload(index, e)}
                    className="hidden"
                    id={`image-upload-${index}`}
                    disabled={isUploading}
                  />
                  <label
                    htmlFor={`image-upload-${index}`}
                    className={`inline-flex items-center px-4 h-9 text-xs font-medium rounded-lg text-cream bg-primary hover:bg-primaryHover cursor-pointer transition-colors ${isUploading ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    {isUploading ? 'Uploading...' : 'Choose Images'}
                  </label>

                  {variant.images.length > 0 && (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                      {variant.images.map((image, imgIndex) => (
                        <div key={imgIndex} className="relative">
                          <img
                            src={image}
                            alt={`Variant ${index + 1} Image ${imgIndex + 1}`}
                            className="w-full h-24 object-cover rounded-lg border border-hairline"
                          />
                          <button
                            type="button"
                            onClick={() => handleRemoveVariantImage(index, imgIndex, image)}
                            className="absolute -top-2 -right-2 bg-red-700 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-800"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Submit Actions */}
        <div className="flex gap-3">
          <AdminButton
            type="submit"
            variant="primary"
            disabled={isUpdating || isLoadingProduct}
            className="px-5 h-10"
          >
            {isUpdating ? (
              <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-cream"></div>
            ) : (
              <FaSave />
            )}
            {isUpdating ? "Updating..." : "Update Product"}
          </AdminButton>
          <Link href="/admin/products/list">
            <AdminButton type="button" variant="secondary" className="px-5 h-10">
              Cancel
            </AdminButton>
          </Link>
        </div>
      </form>
    </motion.div>
  );
}
