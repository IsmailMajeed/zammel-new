import CollectionsOverviewClient from '@/components/collections/CollectionsOverviewClient';
import SchemaScript from '@/components/seo/SchemaScript';
import {
  getActiveCategoriesServer,
  getInitialStorefrontCatalog,
} from '@/lib/catalog/serverQueries';
import { buildBreadcrumbSchema, buildGraph } from '@/lib/schema';
import { WEBSITE_ID, absoluteUrl } from '@/lib/seo/constants';

export const dynamic = 'force-dynamic';

export default async function CollectionsPage() {
  const [categories, catalog] = await Promise.all([
    getActiveCategoriesServer(),
    getInitialStorefrontCatalog({ limit: 24 }),
  ]);

  const itemListElement = categories.map((cat, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: cat.name,
    url: absoluteUrl(`/collections/${cat.slug || cat._id}`),
  }));

  const graph = buildGraph(
    [
      {
        '@type': 'CollectionPage',
        '@id': `${absoluteUrl('/collections')}#webpage`,
        url: absoluteUrl('/collections'),
        name: 'Zammel Collections',
        isPartOf: { '@id': WEBSITE_ID },
      },
      itemListElement.length > 0
        ? {
            '@type': 'ItemList',
            name: 'Zammel Collections',
            numberOfItems: itemListElement.length,
            itemListElement,
          }
        : null,
      buildBreadcrumbSchema([
        { name: 'Home', path: '/' },
        { name: 'Collections', path: '/collections' },
      ]),
    ].filter(Boolean)
  );

  return (
    <>
      <SchemaScript graph={graph} />
      <CollectionsOverviewClient
        categories={categories}
        initialProducts={catalog.products}
        initialTotal={catalog.totalItems}
        initialHasMore={catalog.hasMore}
      />
    </>
  );
}
