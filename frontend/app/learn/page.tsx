import Link from "next/link";
import { GuideIllustration } from "@/components/guide-illustration";
import { filterAudioGuides, guideTopic, guideTopics } from "@/lib/audio-guides";
import { pageMetadata } from "@/lib/seo";
export const metadata=pageMetadata({title:"Car audio knowledge center",description:"Practical guides to RMS, impedance, speakers and installation planning.",path:"/learn"});
export default async function Learn({searchParams}:{searchParams:Promise<{q?:string;topic?:string}>}){
 const params=await searchParams;
 const query=(params.q||"").slice(0,120);
 const topic=guideTopics.find(t=>t===params.topic)||"";
 const guides=filterAudioGuides(query,topic);
 function topicHref(t:string){const p=new URLSearchParams();if(query)p.set("q",query);if(t)p.set("topic",t);return "/learn"+(p.size?"?"+p.toString():"");}
 return <section className="audio-container audio-section guide-library">
  <header className="guide-library-heading"><div><p className="audio-kicker">Bassaddict knowledge center</p>
   <h1 className="audio-title">Car audio guides</h1><p className="audio-muted">Practical guidance for choosing, installing and tuning your sound system.</p></div>
   <Link className="audio-primary" href="/build">Plan a system</Link></header>
  <form action="/learn" className="guide-search">
   <label htmlFor="guide-query">Search guides</label>
   <div><input id="guide-query" name="q" defaultValue={query} maxLength={120} placeholder="Try impedance or installation"/>
    {topic&&<input type="hidden" name="topic" value={topic}/>}<button className="audio-outline">Search</button></div>
  </form>
  <nav className="brand-chips" aria-label="Guide topics">
   {["",...guideTopics].map(t=><Link key={t} href={topicHref(t)} aria-current={topic===t?"page":undefined}>{t||"All topics"}</Link>)}
  </nav>
  <p className="audio-muted" role="status">{guides.length} {guides.length===1?"guide":"guides"}</p>
  {guides.length?<div className="guide-grid">{guides.map(g=><article className="guide-card" key={g.slug}>
   <GuideIllustration slug={g.slug}/><div><p className="audio-kicker">{guideTopic(g.slug)}</p>
    <h2><Link href={'/learn/'+g.slug}>{g.title}</Link></h2><p>{g.summary}</p>
    <Link className="text-action" href={'/learn/'+g.slug}>Read guide →</Link></div>
  </article>)}</div>:<div className="audio-panel"><p>No guides match your search.</p><Link className="audio-outline" href="/learn">Clear search and topics</Link></div>}
 </section>;
}
