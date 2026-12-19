import { unstable_cache } from "next/cache";
import { getProducts, getCategories } from "@/lib/api/products";
import { emptyDiscovery, searchDiscovery } from "@/lib/discovery-search";

async function loadIndex() {
  const [products,categories]=await Promise.all([getProducts(),getCategories()]);
  if(!products.ok||!categories.ok)throw new Error("Catalog unavailable");
  return {products:products.data,categories:categories.data,fallback:!!(products.isFallback||categories.isFallback)};
}

// Cache only successful public catalog reads. A fallback is never stored as the live index.
const cachedIndex=unstable_cache(async()=>{
  const index=await loadIndex();
  if(index.fallback)throw new Error("Catalog unavailable");
  return index;
},["bassaddict-discovery-index-v1"],{revalidate:60});

export async function GET(request:Request) {
  const query=new URL(request.url).searchParams.get("q")?.trim().slice(0,100)||"";
  if(query.length<2)return Response.json(emptyDiscovery);
  try{
    let index;
    try{index=await cachedIndex();}catch{index=await loadIndex();}
    return Response.json({...searchDiscovery(index.products,index.categories,query),fallback:index.fallback});
  }catch{
    return Response.json({...searchDiscovery([],[],query),fallback:true});
  }
}
