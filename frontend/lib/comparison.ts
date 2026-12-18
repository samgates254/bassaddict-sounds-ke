import type { ProductListItem } from "./api/types";
export function normalizeComparison(value:unknown):ProductListItem[]{
  if(!Array.isArray(value))return [];
  const seen=new Set<string>();
  return value.filter((p):p is ProductListItem=>{
    if(!p||typeof p.slug!=="string"||typeof p.name!=="string"||typeof p.category?.name!=="string"||seen.has(p.slug))return false;
    seen.add(p.slug);return true;
  }).slice(0,3);
}
