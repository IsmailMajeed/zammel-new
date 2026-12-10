import BRAND from '@/utils/brandConstants';
import {
  SITE_URL,
  ORG_ID,
  WEBSITE_ID,
  DEFAULT_OG_IMAGE,
  absoluteUrl,
  resolveAbsoluteImageUrl,
} from '@/lib/seo/constants';
import { plainText } from '@/lib/seo/metadata';
import { getProductSlug } from '@/utils/productSlug';

function compact(obj) {
  if (Array.isArray(obj)) {
    return obj.map(compact).filter((v) => v !== undefined && v !== null);
  }
  if (obj && typeof obj === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(obj)) {
      const cleaned = compact(v);
      if (cleaned !== undefined && cleaned !== null && cleaned !== '') {
        if (Array.isArray(cleaned) && cleaned.length === 0) continue;
        out[k] = cleaned;
      }
    }
    return Object.keys(out).length > 0 ? out : undefined;
  }
  return obj;
}

/**
 * Guardiano: filters incomplete or invalid JSON-LD nodes before emission.
 */
function cleanGraphNodes(nodes = []) {
  return nodes
    .map(compact)
    .filter(Boolean)
    .filter((node) => {
      const types = Array.isArray(node['@type']) ? node['@type'] : [node['@type']];
      if (types.includes('BreadcrumbList')) {
        return Array.isArray(node.itemListElement) && node.itemListElement.length > 0;
      }
      if (types.includes('ItemList')) {
        return Array.isArray(node.itemListElement) && node.itemListElement.length > 0;
      }
      if (types.includes('FAQPage')) {
        return Array.isArray(node.mainEntity) && node.mainEntity.length >= 2;
      }
      if (types.includes('Product')) {
        return Boolean(node.name && node.image && (!Array.isArray(node.image) || node.image.length > 0));
      }
      return true;
    });
}

export function buildGraph(nodes = [], { includeBase = false } = {}) {
  const baseNodes = includeBase ? [buildOrganizationSchema(), buildWebSiteSchema()] : [];
  return {
    '@context': 'https://schema.org',
    '@graph': cleanGraphNodes([...baseNodes, ...nodes]),
  };
}

export function serializeGraph(graph) {
  return JSON.stringify(graph).replace(/</g, '\\u003c');
}

export function buildOrganizationSchema() {
  return {
    '@type': ['Organization', 'ClothingStore'],
    '@id': ORG_ID,
    name: BRAND.name,
    url: SITE_URL,
    logo: {
      '@type': 'ImageObject',
      url: DEFAULT_OG_IMAGE,
    },
    description:
      'Pakistani heavyweight fleece and streetwear label offering Open Parcel Delivery (check first, then pay) nationwide.',
    email: BRAND.contact.email,
    telephone: BRAND.contact.phone,
    address: {
      '@type': 'PostalAddress',
      streetAddress: `${BRAND.contact.address.street}, ${BRAND.contact.address.suite}`,
      addressLocality: BRAND.contact.address.city,
      addressRegion: BRAND.contact.address.state,
      postalCode: BRAND.contact.address.zipCode,
      addressCountry: 'PK',
    },
    areaServed: {
      '@type': 'Country',
      name: 'Pakistan',
    },
    sameAs: [BRAND.social.instagram, BRAND.social.facebook].filter(Boolean),
    knowsAbout: [
      'Heavyweight fleece hoodies',
      'Streetwear apparel Pakistan',
      'Open parcel cash on delivery',
    ],
  };
}

export function buildWebSiteSchema() {
  return {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    url: SITE_URL,
    name: BRAND.name,
    publisher: { '@id': ORG_ID },
    inLanguage: 'en-PK',
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${SITE_URL}/collections?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}

export function buildBreadcrumbSchema(items = []) {
  const validItems = items
    .filter((item) => item?.name && item?.path)
    .map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    }));

  if (validItems.length === 0) return null;
  return {
    '@type': 'BreadcrumbList',
    itemListElement: validItems,
  };
}

export function buildProductSchema(product) {
  if (!product) return null;
  const slugOrId = getProductSlug(product);
  if (!slugOrId || !product.name) return null;

  const url = absoluteUrl(`/products/${slugOrId}`);
  const variants = Array.isArray(product.variants) ? product.variants : [];
  const allImages = [
    ...new Set(
      variants
        .flatMap((v) => (Array.isArray(v.images) ? v.images : []))
        .map((img) => resolveAbsoluteImageUrl(img, ''))
        .filter(Boolean)
    ),
  ];

  if (allImages.length === 0) return null;

  const prices = variants
    .map((v) => {
      const raw = Number(v.price) || 0;
      const disc = Number(v.discount) || 0;
      return disc > 0 ? Math.round(raw * (1 - disc / 100)) : Math.round(raw);
    })
    .filter((p) => p > 0);

  const minPrice = prices.length > 0 ? Math.min(...prices) : undefined;
  const totalStock = variants.reduce((sum, v) => sum + (Number(v.quantity) || 0), 0);
  const firstSku = variants.find((v) => v.sku)?.sku;

  const additionalProperty = [
    product.fabric && { '@type': 'PropertyValue', name: 'Fabric', value: product.fabric },
    product.gsm && { '@type': 'PropertyValue', name: 'Fabric Weight', value: `${product.gsm} GSM` },
    product.fit && { '@type': 'PropertyValue', name: 'Fit', value: product.fit },
    {
      '@type': 'PropertyValue',
      name: 'Delivery Inspection',
      value: 'Open parcel before payment (Cash on Delivery)',
    },
  ].filter(Boolean);

  return {
    '@type': 'Product',
    '@id': `${url}#product`,
    name: product.name,
    description: plainText(product.description || product.name, 500),
    url,
    image: allImages,
    sku: firstSku,
    category: product.category?.name,
    brand: {
      '@type': 'Brand',
      name: BRAND.name,
    },
    ...(additionalProperty.length > 0 ? { additionalProperty } : {}),
    ...(minPrice !== undefined
      ? {
          offers: {
            '@type': 'Offer',
            url,
            priceCurrency: 'PKR',
            price: minPrice,
            availability:
              totalStock > 0
                ? 'https://schema.org/InStock'
                : 'https://schema.org/OutOfStock',
            itemCondition: 'https://schema.org/NewCondition',
            seller: { '@id': ORG_ID },
            hasMerchantReturnPolicy: {
              '@type': 'MerchantReturnPolicy',
              applicableCountry: 'PK',
              returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
              merchantReturnDays: 7,
              returnMethod: 'https://schema.org/ReturnByMail',
            },
            shippingDetails: {
              '@type': 'OfferShippingDetails',
              shippingDestination: {
                '@type': 'DefinedRegion',
                addressCountry: 'PK',
              },
              deliveryTime: {
                '@type': 'ShippingDeliveryTime',
                handlingTime: { '@type': 'QuantitativeValue', minValue: 1, maxValue: 2, unitCode: 'DAY' },
                transitTime: { '@type': 'QuantitativeValue', minValue: 1, maxValue: 5, unitCode: 'DAY' },
              },
            },
          },
        }
      : {}),
  };
}

export function buildCollectionItemListSchema({ name, description, path, products = [] }) {
  const url = absoluteUrl(path);
  const itemListElement = products
    .map((p, index) => {
      const slugOrId = getProductSlug(p);
      if (!slugOrId || (!p?.name && !p?.title)) return null;
      return {
        '@type': 'ListItem',
        position: index + 1,
        url: absoluteUrl(`/products/${slugOrId}`),
        name: p.name || p.title,
      };
    })
    .filter(Boolean);

  return [
    {
      '@type': 'CollectionPage',
      '@id': `${url}#webpage`,
      url,
      name,
      description: plainText(description || name, 300),
      isPartOf: { '@id': WEBSITE_ID },
    },
    itemListElement.length > 0
      ? {
          '@type': 'ItemList',
          '@id': `${url}#itemlist`,
          name,
          numberOfItems: itemListElement.length,
          itemListElement,
        }
      : null,
  ].filter(Boolean);
}

export function buildFaqPageSchema(items = []) {
  const valid = items.filter((item) => item?.question && item?.answer);
  if (valid.length < 2) return null;
  return {
    '@type': 'FAQPage',
    mainEntity: valid.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
}
