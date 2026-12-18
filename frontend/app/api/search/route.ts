import { getProducts, getCategories } from "@/lib/api/products";
export async function GET(request:Request){
 const q=new URL(request.url).searchParams.get("q")?.trim().toLowerCase().slice(0,100)||"";
 if(q.length<2)return Response.json({products:[],categories:[]});
 const [p,c]=await Promise.all([getProducts(),getCategories()]);
 return Response.json({
  products:p.ok?p.data.filter(x=>[x.name,x.brand,x.model_number,x.category.name,JSON.stringify(x.specifications||{})].join(" ").toLowerCase().includes(q)).slice(0,6).map(x=>({slug:x.slug,name:x.name,brand:x.brand})):[],
  categories:c.ok?c.data.filter(x=>x.name.toLowerCase().includes(q)).slice(0,4).map(x=>({slug:x.slug,name:x.name})):[]
 });
}
