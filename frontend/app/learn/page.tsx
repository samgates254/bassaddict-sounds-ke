import Link from "next/link";
import { audioGuides } from "@/lib/audio-guides";
import { pageMetadata } from "@/lib/seo";
export const metadata=pageMetadata({title:"Car audio knowledge center",description:"Practical guides to RMS, impedance, speakers and installation planning.",path:"/learn"});
export default function Learn(){return <section className="audio-container audio-section">
 <p className="audio-kicker">Bassaddict knowledge center</p><h1 className="audio-title">Car audio guides</h1>
 <p className="audio-muted">Explore the principles behind your next sound system.</p>
 <div className="gallery-cards">{audioGuides.map((guide,i)=><article className="audio-panel" key={guide.slug}>
  <p className="audio-kicker">Guide {String(i+1).padStart(2,"0")}</p><h2><Link href={`/learn/${guide.slug}`}>{guide.title}</Link></h2>
  <p>{guide.summary}</p><Link className="text-action" href={`/learn/${guide.slug}`}>Read guide →</Link>
 </article>)}</div><Link className="audio-primary mt-4" href="/build">Plan a system</Link>
 </section>}
