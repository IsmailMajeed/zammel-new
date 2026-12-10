import { permanentRedirect } from 'next/navigation';
import ProductDetailClient from '@/components/products/ProductDetailClient';
import SchemaScript from '@/components/seo/SchemaScript';
import FaqSection from '@/components/seo/FaqSection';
import { getProductByIdServer } from '@/lib/catalog/serverQueries';
import { getProductSlug } from '@/utils/productSlug';
import {
  buildBreadcrumbSchema,
  buildGraph,
  buildProductSchema,
} from '@/lib/schema';

export const dynamic = 'force-dynamic';

export default async function ProductPage({ params }) {
  const resolved = await params;
  const id = resolved?.id;
  const result = await getProductByIdServer(id);
  const product = result?.product || null;
  const related = result?.related || [];

  const canonicalSlug = getProductSlug(product);
  if (product && canonicalSlug && id !== canonicalSlug) {
    permanentRedirect(`/products/${canonicalSlug}`);
  }

  const breadcrumbs = [
    { name: 'Home', path: '/' },
    ...(product?.category?.name
      ? [
          {
            name: product.category.name,
            path: `/collections/${product.category.slug || product.category._id}`,
          },
        ]
      : [{ name: 'Collections', path: '/collections' }]),
    ...(product?.name
      ? [{ name: product.name, path: `/products/${canonicalSlug || id}` }]
      : []),
  ];

  const productFaqs = product
    ? [
        {
          question: `Can I inspect ${product.name} before paying?`,
          answer:
            'Yes. Under Zammel’s Open Parcel Cash on Delivery policy, you can open your parcel and inspect fabric, stitching, and sizing before paying the courier.',
        },
        {
          question: 'What are the shipping charges and delivery times?',
          answer:
            'Lahore express delivery takes 1–2 business days (PKR 500). Nationwide standard delivery across Pakistan takes 3–5 business days (PKR 300) and is free on orders above PKR 5,000.',
        },
        {
          question: 'What if the size does not fit?',
          answer:
            'You can request an exchange or return within 7 days of delivery as long as the garment is unused with original tags attached.',
        },
      ]
    : [];

  const graphNodes = [
    buildProductSchema(product),
    buildBreadcrumbSchema(breadcrumbs),
  ].filter(Boolean);

  return (
    <>
      <SchemaScript graph={buildGraph(graphNodes)} />
      <ProductDetailClient
        initialProduct={product}
        initialRelated={related}
        faqSection={
          productFaqs.length >= 2 ? (
            <FaqSection
              items={productFaqs}
              heading="Delivery, open parcel, and sizing"
            />
          ) : null
        }
      />
    </>
  );
}
