import { apiGet } from "@/lib/api/client";
import type { ProductListItem } from "@/lib/api/types";
import { storefrontProduct } from "@/lib/catalog-verification";
import { displayImage } from "@/lib/product-assets";

export type SavedComparison = {
  id: number;
  name: string;
  slugs: string[];
  products: ProductListItem[];
  created_at: string;
};

function currentProducts(record: SavedComparison): SavedComparison {
  return { ...record, products: record.products.map(p => storefrontProduct({ ...p, primary_image: displayImage(p) })) };
}

export async function getMyComparisons() {
  const result = await apiGet<SavedComparison[]>("/me/comparisons/", true);
  return result.ok ? { ...result, data: result.data.map(currentProducts) } : result;
}

export async function getMyComparison(id: number) {
  if (!Number.isSafeInteger(id) || id < 1) return { ok: false as const, status: 400, message: "Invalid comparison." };
  const result = await apiGet<SavedComparison>(`/me/comparisons/${id}/`, true);
  return result.ok ? { ...result, data: currentProducts(result.data) } : result;
}
