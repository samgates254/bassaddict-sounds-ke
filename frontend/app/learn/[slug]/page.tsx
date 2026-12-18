import Link from "next/link";
import { notFound } from "next/navigation";
import { audioGuides, findAudioGuide, guideTopic, relatedAudioGuides, guideChecklist } from "@/lib/audio-guides";
import { GuideChecklist } from "@/components/guide-checklist";
import { GuideIllustration } from "@/components/guide-illustration";
import { ProductCard } from "@/components/product-card";
import { guideProducts } from "@/lib/guide-products";
import { getProducts } from "@/lib/api/products";
import { getBusiness } from "@/lib/api/business";
import { pageMetadata } from "@/lib/seo";
type Props={params:Promise<{slug:string}>};
export function generateStaticParams(){return audioGuides.map(({slug})=>({slug}));}
export async function generateMetadata({params}:Props){
 const {slug}=await params;const guide=findAudioGuide(slug);
 return guide?pageMetadata({title:guide.title,description:guide.summary,path:`/learn/${guide.slug}`}):{};
}
export default async function GuidePage({params}:Props){
 const guide=findAudioGuide((await params).slug);if(!guide)notFound();
 const [catalog,{business}]=await Promise.all([guide.equipment?getProducts():Promise.resolve(null),getBusiness()]);
 const related=catalog?.ok?guideProducts(guide,catalog.data):[];
 return <article className="audio-container audio-section guide-page">
  <Link className="text-action" href="/learn">← All audio guides</Link>
  <header className="guide-hero"><div><p className="audio-kicker">{guideTopic(guide.slug)}</p>
   <h1 className="audio-title">{guide.title}</h1><p className="audio-muted">{guide.summary}</p>
   {guide.tool&&<Link className="audio-primary" href={guide.tool.href}>{guide.tool.label}</Link>}</div>
   <GuideIllustration slug={guide.slug}/></header>
  <div className="guide-reading-layout"><div className="guide-reading">
   {guide.sections.map((section,i)=><section key={section.title}><p className="audio-kicker">Section {String(i+1).padStart(2,"0")}</p>
    <h2>{section.title}</h2><p>{section.body}</p></section>)}
   <GuideChecklist key={guide.slug} items={guideChecklist(guide.slug)}/>
   {guide.references&&<aside className="audio-panel"><h2>Further reading</h2>{guide.references.map(ref=><a className="text-action" key={ref.href} href={ref.href} target="_blank" rel="noopener noreferrer">{ref.label} ↗</a>)}</aside>}
  </div>
  <aside className="guide-related"><nav aria-label="More audio guides" className="audio-panel"><h2>More guides</h2>
   {relatedAudioGuides(guide).map(g=><Link className="text-action" key={g.slug} href={`/learn/${g.slug}`}>{g.title} →</Link>)}
  </nav><div className="audio-panel"><h2>Plan your installation</h2><Link className="text-action" href="/fitment">Check vehicle fitment →</Link>
   <Link className="text-action" href="/installation">Request installation →</Link></div></aside></div>
  {related.length>0&&<section className="guide-equipment"><p className="audio-kicker">From the catalog</p><h2>Related equipment</h2>
   {catalog?.ok&&catalog.isFallback&&<p className="catalog-notice">Local catalog snapshot. Confirm availability with the workshop.</p>}
   <p className="audio-muted">Examples from this equipment category. The workshop confirms suitability for your vehicle.</p>
   <div className="premium-products">{related.map(p=><ProductCard key={p.slug} product={p} whatsappNumber={business.whatsapp_number}/>)}</div>
  </section>}
 </article>;
}
