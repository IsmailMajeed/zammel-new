import { getProductByIdServer } from '@/lib/catalog/serverQueries';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { getProductSlug } from '@/utils/productSlug';

export async function generateMetadata({ params }) {
  const resolved = await params;
  const id = resolved?.id;
  const result = await getProductByIdServer(id);
  const product = result?.product;

  if (!product) {
    return buildPageMetadata({
      title: 'Product Not Found',
      description: 'The requested product could not be found at Zammel.',
      path: `/products/${id || ''}`,
      noindex: true,
    });
  }

  const canonicalSlug = getProductSlug(product);
  const firstImage =
    product.variants?.find((v) => Array.isArray(v.images) && v.images.length > 0)
      ?.images?.[0] || null;

  return buildPageMetadata({
    title: product.name,
    description:
      product.description ||
      `${product.name} by Zammel. Inspect your parcel before payment with Open Parcel COD across Pakistan.`,
    path: `/products/${canonicalSlug || id}`,
    image: firstImage,
    imageAlt: product.name,
    noindex: product.status !== 'active',
  });
}

export default function ProductLayout({ children }) {
  return children;
}
