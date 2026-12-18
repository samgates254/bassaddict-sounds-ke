import { notFound } from "next/navigation";
import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { breadcrumbs, categoryStructuredData } from "@/lib/structured-data";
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
 return <section className="audio-container audio-section">
 <JsonLd data={breadcrumbs([{name:"Home",path:"/"},{name:"Showroom",path:"/products"},{name:c.name,path:"/categories/"+encodeURIComponent(c.slug)}])}/>
 {products.ok && !products.isFallback && <JsonLd data={categoryStructuredData(c,items)}/>}
 <nav aria-label="Breadcrumb" className="mb-6 flex gap-2 text-sm text-stone-400"><Link href="/">Home</Link><span>/</span><Link href="/products">Showroom</Link><span>/</span><span aria-current="page">{c.name}</span></nav>
 <p className="audio-kicker">Equipment category</p><h1 className="audio-title">{c.name}</h1><p className="audio-muted">{c.description}</p>
 <div className="premium-products">{items.map(p=><ProductCard key={p.slug} product={p} whatsappNumber={business.whatsapp_number}/>)}</div></section>;
}
