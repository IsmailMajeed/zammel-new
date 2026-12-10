import CollectionDetailClient from '@/components/collections/CollectionDetailClient';
import SchemaScript from '@/components/seo/SchemaScript';
import { getCollectionBySlugServer } from '@/lib/catalog/serverQueries';
import {
  buildBreadcrumbSchema,
  buildCollectionItemListSchema,
  buildGraph,
} from '@/lib/schema';

export const dynamic = 'force-dynamic';

export default async function CollectionPage({ params }) {
  const resolved = await params;
  const slug = resolved?.slug;
  const data = await getCollectionBySlugServer(slug);

  const category = data?.category || null;
  const products = data?.products || [];
  const totalItems = data?.totalItems || 0;
  const hasMore = data?.hasMore || false;

  const graphNodes = category
    ? [
        ...buildCollectionItemListSchema({
          name: category.name,
          description: category.description || `${category.name} collection at Zammel`,
          path: `/collections/${category.slug || slug}`,
          products,
        }),
        buildBreadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Collections', path: '/collections' },
          { name: category.name, path: `/collections/${category.slug || slug}` },
        ]),
      ].filter(Boolean)
    : [];

  return (
    <>
      <SchemaScript graph={buildGraph(graphNodes)} />
      <CollectionDetailClient
        category={category}
        initialProducts={products}
        initialTotal={totalItems}
        initialHasMore={hasMore}
      />
    </>
  );
}
