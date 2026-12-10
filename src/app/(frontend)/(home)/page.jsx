import HomeStorefront from '@/components/home/HomeStorefront';
import SchemaScript from '@/components/seo/SchemaScript';
import FaqSection from '@/components/seo/FaqSection';
import { getInitialStorefrontCatalog } from '@/lib/catalog/serverQueries';
import { buildCollectionItemListSchema, buildGraph } from '@/lib/schema';

export const dynamic = 'force-dynamic';

const HOME_FAQS = [
  {
    question: 'How does Open Parcel Delivery work at Zammel?',
    answer:
      'Every cash-on-delivery parcel from Zammel can be opened and inspected at your doorstep for fabric weight, stitching, and size before paying the rider.',
  },
  {
    question: 'What fabric weight and blend do Zammel hoodies use?',
    answer:
      'Our core hoodies are stitched from 320 GSM brushed interior fleece (80% cotton / 20% polyester) designed for warmth and clean everyday drape.',
  },
  {
    question: 'How long does delivery take across Pakistan?',
    answer:
      'Express shipping in Lahore and major hubs takes 1–2 business days (PKR 500). Standard nationwide delivery takes 3–5 business days (PKR 300) and is free on orders above PKR 5,000.',
  },
  {
    question: 'Can I exchange my hoodie if the size does not fit?',
    answer:
      'Yes. Unused garments with original tags and packaging can be exchanged or returned within 7 days of delivery.',
  },
];

export default async function HomePage() {
  const { products, totalItems, hasMore, categories } =
    await getInitialStorefrontCatalog({ limit: 20 });

  const schemaNodes = buildCollectionItemListSchema({
    name: 'Zammel Catalog',
    description: 'Heavyweight fleece hoodies and everyday streetwear in Pakistan.',
    path: '/',
    products,
  });

  return (
    <>
      <SchemaScript graph={buildGraph(schemaNodes)} />
      <HomeStorefront
        initialProducts={products}
        initialTotal={totalItems}
        initialHasMore={hasMore}
        initialCategories={categories}
        faqSection={
          <FaqSection
            items={HOME_FAQS}
            heading="Ordering, fabric, and open-parcel questions"
            layout="split"
          />
        }
      />
    </>
  );
}
