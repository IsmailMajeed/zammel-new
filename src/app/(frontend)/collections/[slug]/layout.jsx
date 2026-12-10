import { getCollectionBySlugServer } from '@/lib/catalog/serverQueries';
import { buildPageMetadata } from '@/lib/seo/metadata';

export async function generateMetadata({ params }) {
  const resolved = await params;
  const slug = resolved?.slug;
  const data = await getCollectionBySlugServer(slug);
  const category = data?.category;

  if (!category) {
    const fallbackName = String(slug || 'Collection')
      .replace(/[-_]/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase());
    return buildPageMetadata({
      title: fallbackName,
      description: `Explore the ${fallbackName} collection at Zammel with Open Parcel Cash on Delivery across Pakistan.`,
      path: `/collections/${slug || ''}`,
      noindex: !data,
    });
  }

  return buildPageMetadata({
    title: category.name,
    description:
      category.description ||
      `Shop ${category.name} from Zammel in Pakistan. Inspect your parcel before paying with Open Parcel COD.`,
    path: `/collections/${category.slug || slug}`,
    image: category.image || null,
    imageAlt: category.name,
  });
}

export default function CollectionSlugLayout({ children }) {
  return children;
}
