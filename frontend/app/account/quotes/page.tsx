import Link from "next/link";
import { getMyQuoteBriefs } from "@/lib/api/quote-briefs";
import { getProducts } from "@/lib/api/products";
import { QuoteBriefList } from "@/components/quote-brief-list";

export const metadata={title:"Saved quote briefs"};

export default async function SavedQuoteBriefsPage(){
  const result=await getMyQuoteBriefs();
  const catalog=result.ok&&result.data.some(r=>r.items.length)?await getProducts():null;
  return <section><p className="audio-kicker">Private workspace</p><h1 className="audio-title">Saved quote briefs</h1>
    <p className="audio-muted">Restore a named quotation brief on any signed-in device.</p>
    {!result.ok?<p role="alert">Saved briefs could not be loaded. Please try again.</p>:result.data.length?
      <QuoteBriefList records={result.data} products={catalog?.ok&&!catalog.isFallback?catalog.data:[]}
        catalogAvailable={!catalog||(catalog.ok&&!catalog.isFallback)}/>:
      <div className="audio-panel"><p>No quote briefs saved to your account yet.</p><Link className="audio-primary" href="/cart">Open quote brief</Link></div>}
  </section>;
}
