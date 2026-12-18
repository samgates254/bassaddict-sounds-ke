import Link from "next/link";
import { notFound } from "next/navigation";
import { audioGuides, findAudioGuide } from "@/lib/audio-guides";
import { pageMetadata } from "@/lib/seo";
type Props={params:Promise<{slug:string}>};
export function generateStaticParams(){return audioGuides.map(({slug})=>({slug}));}
export async function generateMetadata({params}:Props){
 const {slug}=await params;const guide=findAudioGuide(slug);
 return guide?pageMetadata({title:guide.title,description:guide.summary,path:`/learn/${guide.slug}`}):{};
}
export default async function GuidePage({params}:Props){
 const guide=findAudioGuide((await params).slug);if(!guide)notFound();
 return <article className="audio-container audio-section guide-page">
  <Link className="text-action" href="/learn">← All audio guides</Link>
  <p className="audio-kicker">Bassaddict knowledge center</p><h1 className="audio-title">{guide.title}</h1>
  <p className="audio-muted">{guide.summary}</p>
  {guide.sections.map(section=><section className="audio-panel" key={section.title}><h2>{section.title}</h2><p>{section.body}</p></section>)}
  <div className="audio-actions">
   {guide.tool&&<Link className="audio-primary" href={guide.tool.href}>{guide.tool.label}</Link>}
   {guide.equipment&&<Link className="audio-outline" href={`/products?search=${encodeURIComponent(guide.equipment)}`}>Find related equipment</Link>}
   {guide.slug==="component-and-coaxial"&&<Link className="audio-outline" href="/fitment">Check vehicle fitment</Link>}
  </div>
  {guide.references&&<aside className="audio-panel"><h2>Further reading</h2>{guide.references.map(ref=><a className="text-action" key={ref.href} href={ref.href} target="_blank" rel="noopener noreferrer">{ref.label} ↗</a>)}</aside>}
  <nav aria-label="More audio guides" className="audio-panel"><h2>More guides</h2>
   {audioGuides.filter(g=>g.slug!==guide.slug).slice(0,3).map(g=><Link className="text-action" key={g.slug} href={`/learn/${g.slug}`}>{g.title} →</Link>)}
  </nav>
 </article>;
}
