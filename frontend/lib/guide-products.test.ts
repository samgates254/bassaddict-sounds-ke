import test from "node:test";
import assert from "node:assert/strict";
import type { ProductListItem } from "./api/types.ts";
import { findAudioGuide } from "./audio-guides.ts";
import { guideProducts } from "./guide-products.ts";

test("guide equipment is drawn from matching catalog categories",()=>{
 const product=(name:string,category:string,extra:Partial<ProductListItem>={}):ProductListItem=>({
  id:1,slug:name,name,brand:"",model_number:"",category:{name:category,slug:category},
  public_price:null,price_type:"ON_REQUEST",stock_status:"CHECK",featured:false,primary_image:null,...extra,
 });
 const guide=findAudioGuide("choosing-an-amplifier")!;
 const items=guideProducts(guide,[product("Amp","Amplifiers"),product("Subwoofer","Subwoofers"),
  product("Unavailable amplifier","Amplifiers",{stock_status:"OUT_OF_STOCK",availability_verified:true})]);
 assert.deepEqual(items.map(p=>p.name),["Amp"]);
});
