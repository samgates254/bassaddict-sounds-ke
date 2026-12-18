import { getProducts } from "@/lib/api/products";
import { GuestFavorites } from "@/components/guest-favorites";
export const metadata={title:"Saved equipment",robots:{index:false}};
export default async function Favorites(){
 const products=await getProducts();
 return <section className="audio-container audio-section"><h1 className="audio-title">Saved equipment</h1><GuestFavorites products={products.ok?products.data:[]}/></section>;
}
