import { connectToDb } from '@/lib/mongodb';
import Product from '@/models/Product';
import Category from '@/models/Category';
import { SITE_URL } from '@/lib/seo/constants';
import { getProductSlug } from '@/utils/productSlug';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

function escapeXml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export async function GET() {
  const staticPages = [
    { path: '', changeFreq: 'daily', priority: '1.0' },
    { path: '/collections', changeFreq: 'weekly', priority: '0.9' },
    { path: '/about', changeFreq: 'monthly', priority: '0.7' },
    { path: '/contact', changeFreq: 'monthly', priority: '0.7' },
    { path: '/shipping', changeFreq: 'monthly', priority: '0.6' },
    { path: '/returns', changeFreq: 'monthly', priority: '0.6' },
    { path: '/size-guide', changeFreq: 'monthly', priority: '0.6' },
    { path: '/faq', changeFreq: 'monthly', priority: '0.7' },
    { path: '/privacy', changeFreq: 'yearly', priority: '0.3' },
    { path: '/terms', changeFreq: 'yearly', priority: '0.3' },
  ];

  let products = [];
  let categories = [];

  try {
    await connectToDb();
    [products, categories] = await Promise.all([
      Product.find({ status: 'active' })
        .select('_id slug name updatedAt variants')
        .limit(1000)
        .lean(),
      Category.find({ status: 'active' })
        .select('slug _id updatedAt')
        .limit(200)
        .lean(),
    ]);
  } catch (error) {
    console.error('Sitemap DB error:', error);
    return new Response('Sitemap temporarily unavailable', {
      status: 503,
      headers: {
        'Cache-Control': 'no-store',
        'Retry-After': '300',
      },
    });
  }

  const staticEntries = staticPages.map(
    ({ path, changeFreq, priority }) => `  <url>
    <loc>${escapeXml(`${SITE_URL}${path}`)}</loc>
    <changefreq>${changeFreq}</changefreq>
    <priority>${priority}</priority>
  </url>`
  );

  const collectionEntries = categories
    .map((category) => {
      const slug = category?.slug || category?._id?.toString();
      if (!slug) return '';
      const lastmod = category.updatedAt
        ? `\n    <lastmod>${new Date(category.updatedAt).toISOString()}</lastmod>`
        : '';
      return `  <url>
    <loc>${escapeXml(`${SITE_URL}/collections/${slug}`)}</loc>${lastmod}
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`;
    })
    .filter(Boolean);

  const productEntries = products
    .filter((product) => {
      const hasImage = product?.variants?.some((v) => Array.isArray(v.images) && v.images.length > 0);
      return Boolean(product?._id && hasImage);
    })
    .map((product) => {
      const slugOrId = getProductSlug(product);
      const lastmod = product.updatedAt
        ? `\n    <lastmod>${new Date(product.updatedAt).toISOString()}</lastmod>`
        : '';
      return `  <url>
    <loc>${escapeXml(`${SITE_URL}/products/${slugOrId}`)}</loc>${lastmod}
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`;
    });

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...staticEntries, ...collectionEntries, ...productEntries].join('\n')}
</urlset>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=3600',
    },
  });
}
