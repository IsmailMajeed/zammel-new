import BRAND from '@/utils/brandConstants';

export function buildLlmsTxt(baseUrl) {
  const base = baseUrl.replace(/\/+$/, '');
  const line = (label, path, note) => `- [${label}](${base}${path}): ${note}`;

  return [
    `# ${BRAND.name}`,
    '',
    `> ${BRAND.name} is a Pakistani apparel and heavyweight fleece storefront offering Open Parcel Delivery across Pakistan — customers inspect their parcel before paying on Cash on Delivery.`,
    '',
    `Operated from ${BRAND.contact.address.city}, Pakistan (${BRAND.contact.email}, ${BRAND.contact.phone}). Currency is Pakistani Rupee (PKR). Standard shipping is PKR 300 (3-5 business days nationwide; free on orders above PKR 5,000), and Express shipping is PKR 500 (1-2 business days in major cities). Unused items with tags can be returned or exchanged within 7 days of delivery.`,
    '',
    'Page URL structure:',
    '- `/products/<slug>`: individual garment page with fabric blend, GSM weight, fit notes, color/size availability, PKR pricing, and size chart.',
    '- `/collections/<slug>`: category catalog page with price and sort controls.',
    '',
    '## Storefront',
    '',
    line('Home', '/', 'featured catalog, active collections, and Open Parcel policy overview'),
    line('All Collections', '/collections', 'browse all active apparel categories'),
    line('Hoodies', '/collections/hoodies', 'heavyweight fleece pullover and zip-up hoodies'),
    '',
    '## Policies & Sizing',
    '',
    line('Shipping Information', '/shipping', 'Lahore 1-2 day express, 3-5 day nationwide delivery, and free shipping threshold'),
    line('Returns & Exchanges', '/returns', '7-day return and size exchange terms plus Open Parcel COD inspection policy'),
    line('Size Guide', '/size-guide', 'chest, length, and sleeve measurements in inches (S to XXL)'),
    line('Frequently Asked Questions', '/faq', 'answers on Open Parcel COD, delivery timelines, sizing, and authenticity'),
    line('About Zammel', '/about', 'brand story and quality standards'),
    line('Contact', '/contact', 'customer support email, phone, and Valencia Town Lahore studio hours'),
    '',
    '## Optional',
    '',
    line('XML Sitemap', '/sitemap.xml', 'indexable public routes, collections, and active product URLs'),
    line('Privacy Policy', '/privacy', 'customer data and cookie handling'),
    line('Terms of Service', '/terms', 'orders, pricing, and governing law in Pakistan'),
    '',
  ].join('\n');
}
