import type { AudioGuide } from "./audio-guides.ts";
import type { ProductListItem } from "./api/types.ts";
import { equipmentKind } from "./recommendations.ts";

export function guideProducts(guide:AudioGuide, products:ProductListItem[]):ProductListItem[] {
  const kind=guide.equipment==="DSP"?"processor":guide.equipment;
  if(!kind)return [];
  return products.filter(p=>(equipmentKind(p)===kind||(kind==="speaker"&&equipmentKind(p)==="component"))&&!(p.availability_verified&&p.stock_status==="OUT_OF_STOCK"))
    .sort((a,b)=>Number(b.featured)-Number(a.featured)||
      Number(b.specifications_verified===true)-Number(a.specifications_verified===true)||a.name.localeCompare(b.name))
    .slice(0,3);
}
