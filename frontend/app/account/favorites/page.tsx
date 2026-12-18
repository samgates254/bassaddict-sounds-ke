import Link from "next/link";
import { getFavorites } from "@/lib/api/garage";
import { getProducts } from "@/lib/api/products";
import { ProductCard } from "@/components/product-card";
export const metadata={title:"Favorite equipment"};
export default async function FavoritesPage(){
 const [favorites,products]=await Promise.all([getFavorites(),getProducts()]);
 const saved=favorites.ok&&products.ok?products.data.filter(p=>favorites.data.some(f=>f.product===p.slug)):[];
 return <section><p className="audio-kicker">My Bassaddict</p><h1 className="audio-title">Favorite equipment</h1>
 {!favorites.ok?<p role="alert">Favorites could not be loaded.</p>:saved.length?<div className="premium-products">{saved.map(p=><ProductCard key={p.slug} product={p}/>)}</div>:<div className="audio-panel"><p>No saved equipment yet.</p><Link className="audio-primary" href="/products">Explore equipment</Link></div>}</section>;
}
