import test from "node:test";
import assert from "node:assert/strict";
import type { ProductDetail } from "./api/types.ts";
import { breadcrumbs, categoryStructuredData, jsonLd, productStructuredData, publicImageUrl } from "./structured-data.ts";

const product: ProductDetail = {
  id: 1, name: "Test Speaker", slug: "test-speaker", brand: "Test", model_number: "S1",
  category: { name: "Speakers", slug: "speakers" }, public_price: "12345",
  public_price_verified: true, price_type: "FIXED", stock_status: "CHECK",
  featured: false, primary_image: null, description: "Catalog description",
  specifications: { "RMS power": "60 W", Impedance: "4 ohms" }, images: [],
};

test("product markup includes verified facts without prices or inferred offers", () => {
  const images = [
    { image_url: "/images/speaker.jpg", kind: "PHOTO" },
    { image_url: "/images/speaker.jpg", kind: "PHOTO" },
    { image_url: "/images/wiring.jpg", kind: "DIAGRAM" },
    { image_url: "javascript:alert(1)" },
  ];
  const unverified = productStructuredData(product, images);
  assert.equal("additionalProperty" in unverified, false);
  assert.equal("description" in unverified, false);
  assert.deepEqual(unverified.image, ["https://bassaddict.co.ke/images/speaker.jpg"]);
  const verified = productStructuredData({ ...product, specifications_verified: true }, images);
  assert.equal(verified.additionalProperty?.length, 2);
  assert.equal(verified.description, "Catalog description");
  assert.doesNotMatch(JSON.stringify(verified), /12345|offers|price|aggregateRating/i);
});

test("JSON-LD is safe inside a script and rejects unsafe image URLs", () => {
  const serialized = jsonLd({ name: "</script><script>alert(1)</script>\u2028" });
  assert.doesNotMatch(serialized, /<|[\u2028]/);
  assert.equal(JSON.parse(serialized).name, "</script><script>alert(1)</script>\u2028");
  assert.equal(publicImageUrl("//example.com/image.jpg"), null);
  assert.equal(publicImageUrl("http://example.com/image.jpg"), null);
  assert.equal(publicImageUrl("https://user:pass@example.com/image.jpg"), null);
});

test("category lists and breadcrumbs use ordered canonical links", () => {
  const list = categoryStructuredData(product.category, [product]);
  assert.equal(list.itemListElement[0].position, 1);
  assert.equal(list.itemListElement[0].url, "https://bassaddict.co.ke/products/test-speaker");
  const crumbs = breadcrumbs([{ name: "Home", path: "/" }, { name: "Speakers", path: "/categories/speakers" }]);
  assert.equal(crumbs.itemListElement[1].position, 2);
  assert.equal(crumbs.itemListElement[1].item, "https://bassaddict.co.ke/categories/speakers");
});
