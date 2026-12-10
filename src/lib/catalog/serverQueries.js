import mongoose from 'mongoose';
import { connectToDb } from '@/lib/mongodb';
import Product from '@/models/Product';
import Category from '@/models/Category';

function serializeDoc(doc) {
  return JSON.parse(JSON.stringify(doc));
}

export async function getInitialStorefrontCatalog({ limit = 20 } = {}) {
  try {
    await connectToDb();
    const [products, totalItems, categories] = await Promise.all([
      Product.find({ status: 'active' })
        .populate('category', 'name slug')
        .sort({ featured: -1, createdAt: -1 })
        .limit(limit)
        .lean(),
      Product.countDocuments({ status: 'active' }),
      Category.find({ status: 'active' })
        .sort({ order: 1, name: 1 })
        .limit(100)
        .lean(),
    ]);

    return {
      products: serializeDoc(products),
      totalItems,
      hasMore: totalItems > limit,
      categories: serializeDoc(categories),
    };
  } catch (error) {
    console.error('getInitialStorefrontCatalog error:', error?.message);
    return { products: [], totalItems: 0, hasMore: false, categories: [] };
  }
}

export async function getActiveCategoriesServer() {
  try {
    await connectToDb();
    const [categories, counts] = await Promise.all([
      Category.find({ status: 'active' })
        .sort({ order: 1, name: 1 })
        .limit(100)
        .lean(),
      Product.aggregate([
        { $match: { status: 'active' } },
        { $group: { _id: '$category', count: { $sum: 1 } } },
      ]),
    ]);

    const countMap = new Map(
      counts.map((entry) => [String(entry._id), entry.count])
    );

    return serializeDoc(
      categories.map((category) => ({
        ...category,
        productCount: countMap.get(String(category._id)) || 0,
      }))
    );
  } catch (error) {
    console.error('getActiveCategoriesServer error:', error?.message);
    return [];
  }
}

export async function getCollectionBySlugServer(slug) {
  if (!slug) return null;
  try {
    await connectToDb();
    const query = mongoose.Types.ObjectId.isValid(slug)
      ? { $or: [{ slug }, { _id: slug }], status: 'active' }
      : { slug, status: 'active' };
    const category = await Category.findOne(query).lean();
    if (!category) return null;

    const products = await Product.find({ category: category._id, status: 'active' })
      .populate('category', 'name slug')
      .sort({ featured: -1, createdAt: -1 })
      .limit(20)
      .lean();

    const totalItems = await Product.countDocuments({ category: category._id, status: 'active' });

    return {
      category: serializeDoc(category),
      products: serializeDoc(products),
      totalItems,
      hasMore: totalItems > 20,
    };
  } catch (error) {
    console.error('getCollectionBySlugServer error:', error?.message);
    return null;
  }
}

export async function getProductByIdServer(identifier) {
  if (!identifier) return null;
  try {
    await connectToDb();
    const isObjectId = mongoose.Types.ObjectId.isValid(identifier);
    const query = isObjectId
      ? { $or: [{ slug: identifier }, { _id: identifier }] }
      : { slug: identifier };

    const product = await Product.findOne(query)
      .populate('category', 'name slug')
      .lean();
    if (!product) return null;

    const related = await Product.find({
      status: 'active',
      _id: { $ne: product._id },
    })
      .populate('category', 'name slug')
      .sort({ featured: -1, createdAt: -1 })
      .limit(4)
      .lean();

    return {
      product: serializeDoc(product),
      related: serializeDoc(related),
    };
  } catch (error) {
    console.error('getProductByIdServer error:', error?.message);
    return null;
  }
}
