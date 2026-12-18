import type { ProductDetail } from "./api/types.ts";
import { specEntries } from "./specifications.ts";

const origin = "https://bassaddict.co.ke";

export function publicImageUrl(value: string): string | null {
  if (!value || value.startsWith("//")) return null;
  try {
    const url = new URL(value, origin);
    if (url.protocol !== "https:" || url.username || url.password) return null;
    return url.href;
  } catch { return null; }
}

export function jsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
}

export function breadcrumbs(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem", position: index + 1, name: item.name, item: origin + item.path,
    })),
  };
}

export function productStructuredData(product: ProductDetail, images: { image_url: string; kind?: string }[]) {
  const url = origin + "/products/" + encodeURIComponent(product.slug);
  const photos = [...new Set(images.filter(i => i.kind !== "DIAGRAM").map(i => publicImageUrl(i.image_url))
    .filter((u): u is string => !!u))];
  const properties = product.specifications_verified === true
    ? specEntries(product.specifications).filter(([name, value]) => name && value && value !== "Unknown") : [];
  return {
    "@context": "https://schema.org", "@type": "Product", "@id": url + "#product", url,
    name: product.name,
    ...(product.brand ? { brand: { "@type": "Brand", name: product.brand } } : {}),
    ...(product.model_number ? { model: product.model_number } : {}),
    category: product.category.name,
    ...(photos.length ? { image: photos } : {}),
    ...(product.specifications_verified && product.description ? { description: product.description } : {}),
    ...(properties.length ? { additionalProperty: properties.map(([name, value]) => ({
      "@type": "PropertyValue", name, value,
    })) } : {}),
  };
}

export function categoryStructuredData(category: { name: string; slug: string }, products: { name: string; slug: string }[]) {
  return {
    "@context": "https://schema.org", "@type": "ItemList",
    name: category.name, url: origin + "/categories/" + encodeURIComponent(category.slug),
    itemListElement: products.map((product, index) => ({
      "@type": "ListItem", position: index + 1, name: product.name,
      url: origin + "/products/" + encodeURIComponent(product.slug),
    })),
  };
}
