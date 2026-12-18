import test from "node:test";
import assert from "node:assert/strict";
import { storefrontProduct } from "./catalog-verification.ts";
import type { ProductListItem } from "./api/types.ts";

const product: ProductListItem = {
  id: 1, slug: "test", name: "Test", brand: "", model_number: "",
  category: { name: "Audio", slug: "audio" }, featured: false, primary_image: null,
  public_price: "12000.00", price_type: "FIXED", stock_status: "IN_STOCK",
  specifications: { "RMS Power": "100 W" },
};

test("unconfirmed legacy values cannot drive storefront claims", () => {
  const result = storefrontProduct(product);
  assert.deepEqual(result.specifications, {});
  assert.equal(result.stock_status, "CHECK");
  assert.equal(result.public_price, null);
  assert.equal(result.price_type, "ON_REQUEST");
  assert.equal(product.public_price, "12000.00");
});

test("each confirmation independently controls its data", () => {
  const result = storefrontProduct({ ...product, specifications_verified: true, availability_verified: true, public_price_verified: true });
  assert.deepEqual(result.specifications, product.specifications);
  assert.equal(result.stock_status, "IN_STOCK");
  assert.equal(result.public_price, "12000.00");
});
