import { notFound } from "next/navigation";
import { getCategories, getProducts } from "@/lib/api/products";
import { getBusiness } from "@/lib/api/business";
import { ProductCard } from "@/components/product-card";
import { pageMetadata } from "@/lib/seo";
export async function generateMetadata({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;const cats=await getCategories();const c=cats.ok?cats.data.find(c=>c.slug===slug):undefined;
 return pageMetadata({title:c?.name||"Equipment category",description:c?.description||"Explore automotive audio equipment at Bassaddict Sounds KE.",path:"/categories/"+encodeURIComponent(slug)});
}
export default async function CategoryPage({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;const [cats,products,{business}]=await Promise.all([getCategories(),getProducts(),getBusiness()]);
 const c=cats.ok?cats.data.find(c=>c.slug===slug):undefined;if(!c)notFound();
 const items=products.ok?products.data.filter(p=>p.category.slug===slug):[];
 return <section className="audio-container audio-section"><p className="audio-kicker">Equipment category</p><h1 className="audio-title">{c.name}</h1><p className="audio-muted">{c.description}</p>
 <div className="premium-products">{items.map(p=><ProductCard key={p.slug} product={p} whatsappNumber={business.whatsapp_number}/>)}</div></section>;
}
