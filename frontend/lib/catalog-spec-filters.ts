import type { ProductListItem } from "./api/types.ts";
import { findSpec } from "./specifications.ts";

/** Accept only a single explicit watt value from a verified RMS field. */
export function verifiedRmsWatts(product: Pick<ProductListItem, "specifications" | "specifications_verified">): number | null {
  if (product.specifications_verified !== true) return null;
  const value = findSpec(product.specifications, "rms");
  // Values such as "60 W x 4 channels" need a per-channel interpretation.
  const match = /^\s*(\d+(?:\.\d+)?)\s*(?:W|watts?)\s*(?:RMS|nominal|nom)?\s*$/i.exec(value);
  if (!match) return null;
  const watts = Number(match[1]);
  return Number.isFinite(watts) && watts > 0 ? watts : null;
}

export function rmsRange(min: string, max: string): { min: number | null; max: number | null; valid: boolean } {
  function parse(value: string): number | null {
    if (!value) return null;
    if (!/^\d+(?:\.\d+)?$/.test(value)) return NaN;
    const n = Number(value);
    return Number.isFinite(n) && n >= 0 && n <= 1_000_000 ? n : NaN;
  }
  const lower = parse(min), upper = parse(max);
  return { min: lower, max: upper, valid: !Number.isNaN(lower) && !Number.isNaN(upper) &&
    (lower === null || upper === null || lower <= upper) };
}

export function matchesRmsRange(product: Pick<ProductListItem, "specifications" | "specifications_verified">,
  range: ReturnType<typeof rmsRange>): boolean {
  if (!range.valid) return false;
  if (range.min === null && range.max === null) return true;
  const watts = verifiedRmsWatts(product);
  return watts !== null && (range.min === null || watts >= range.min) && (range.max === null || watts <= range.max);
}
