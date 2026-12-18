"use server";

import { revalidatePath } from "next/cache";
import { getApiUrl } from "@/lib/config";
import { readAccessToken } from "@/lib/auth/session";
import type { SavedComparison } from "@/lib/api/comparisons";
import { storefrontProduct } from "@/lib/catalog-verification";
import { displayImage } from "@/lib/product-assets";

export async function saveComparisonAction(name: string, slugs: string[]): Promise<{ok: boolean; record?: SavedComparison; error?: string}> {
  const token = await readAccessToken();
  if (!token) return { ok: false, error: "Sign in to save comparisons to your account." };
  if (typeof name !== "string" || !name.trim() || name.trim().length > 100 ||
      !Array.isArray(slugs) || slugs.length < 1 || slugs.length > 3 ||
      slugs.some(s => typeof s !== "string" || !/^[a-zA-Z0-9_-]{1,220}$/.test(s)) ||
      new Set(slugs).size !== slugs.length) return { ok: false, error: "Check the comparison details." };
  try {
    const response = await fetch(`${getApiUrl()}/me/comparisons/`, {
      method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ name: name.trim(), slugs }), cache: "no-store", signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return { ok: false, error: "Unable to save. Some equipment may have left the catalog." };
    const record = await response.json() as SavedComparison;
    record.products = record.products.map(p => storefrontProduct({ ...p, primary_image: displayImage(p) }));
    revalidatePath("/account/comparisons");
    return { ok: true, record };
  } catch { return { ok: false, error: "Unable to reach the account service." }; }
}

export async function deleteComparisonAction(id: number): Promise<boolean> {
  const token = await readAccessToken();
  if (!token || !Number.isSafeInteger(id) || id < 1) return false;
  try {
    const response = await fetch(`${getApiUrl()}/me/comparisons/${id}/`, {
      method: "DELETE", headers: { Authorization: `Bearer ${token}` }, cache: "no-store", signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return false;
  } catch { return false; }
  revalidatePath("/account/comparisons");
  return true;
}
