export function slugifyProductName(value = '') {
  return String(value)
    .toLowerCase()
    .trim()
    .replace(/['’"]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function getProductSlug(product) {
  if (!product) return '';
  if (typeof product.slug === 'string' && product.slug.trim()) {
    return product.slug.trim();
  }
  const fromName = slugifyProductName(product.name || product.title || '');
  if (fromName) return fromName;
  return (product._id || product.id || '').toString();
}

export function getProductPath(product) {
  const slug = getProductSlug(product);
  return slug ? `/products/${slug}` : '/collections';
}
