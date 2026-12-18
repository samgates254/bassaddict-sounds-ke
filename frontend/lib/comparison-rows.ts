import type { ProductListItem } from "./api/types.ts";
import { findSpec, specEntries } from "./specifications.ts";
import { stockLabel } from "./format.ts";

type SpecKind = Parameters<typeof findSpec>[1];
export type ComparisonRow = { id: string; label: string; values: string[]; differs: boolean };

function normalized(value: string) {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

export function comparisonRows(products: ProductListItem[]): ComparisonRow[] {
  const rows: ComparisonRow[] = [];
  function add(id: string, label: string, values: string[]) {
    const safeValues = values.map(v => v || "Unknown");
    const known = new Set(safeValues.map(normalized).filter(v => v && v !== "unknown" && v !== "check availability"));
    rows.push({ id, label, values: safeValues, differs: known.size > 1 });
  }
  add("brand", "Brand", products.map(p => p.brand));
  add("model", "Model", products.map(p => p.model_number));
  add("category", "Category", products.map(p => p.category.name));

  const common: [SpecKind, string][] = [
    ["rms", "RMS power"], ["impedance", "Impedance"], ["channels", "Channels"],
    ["dimensions", "Dimensions"], ["sensitivity", "Sensitivity"], ["frequency", "Frequency response"],
  ];
  const entries = products.map(p => specEntries(p.specifications));
  const consumed = entries.map(() => new Set<string>());
  for (const [kind, label] of common) {
    add(kind, label, products.map(p => findSpec(p.specifications, kind)));
    entries.forEach((list, index) => {
      // Consume only the first field used by findSpec, preserving other technical fields.
      const match = list.find(([key, value]) =>
        findSpec({ [key]: value }, kind) !== "Unknown" &&
        findSpec(products[index].specifications, kind) === value);
      if (match) consumed[index].add(match[0]);
    });
  }
  const extraKeys = new Map<string, string>();
  entries.forEach((list, index) => list.forEach(([key]) => {
    if (!consumed[index].has(key)) extraKeys.set(normalized(key), key);
  }));
  for (const [key, label] of extraKeys) {
    add("extra:" + key, label, entries.map((list, index) =>
      list.find(([name]) => normalized(name) === key && !consumed[index].has(name))?.[1] || "Unknown"));
  }
  add("availability", "Availability", products.map(p => stockLabel(p.stock_status)));
  return rows;
}
