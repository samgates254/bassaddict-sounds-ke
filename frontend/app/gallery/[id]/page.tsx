import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { getInstallations } from "@/lib/api/workshop";
import { getBusiness } from "@/lib/api/business";
import { getProducts } from "@/lib/api/products";
import { getServices } from "@/lib/api/services";
import { whatsappHref } from "@/lib/whatsapp";
import { pageMetadata } from "@/lib/seo";
import { BeforeAfterViewer } from "@/components/before-after-viewer";
import { PortfolioImage } from "@/components/installation-gallery";
import { VideoPlayback } from "@/components/video-playback";

export async function generateMetadata({params}:{params:Promise<{id:string}>}) {
  const {id}=await params;
  const result=await getInstallations();
  const project=result.ok?result.data.find(p=>p.id===Number(id)):undefined;
  return pageMetadata({title:project?.title||"Installation portfolio",description:project?.description||"Bassaddict Sounds KE workshop portfolio.",path:"/gallery/"+encodeURIComponent(id)});
}

export default async function Project({params}:{params:Promise<{id:string}>}) {
  const {id}=await params;
  const [result,{business},catalog,services]=await Promise.all([getInstallations(),getBusiness(),getProducts(),getServices()]);
  const project=result.ok?result.data.find(p=>p.id===Number(id)):undefined;
  if(!project) notFound();
  const equipment=catalog.ok?catalog.data.filter(p=>project.equipment.includes(p.slug)):[];
  const relatedServices=services.ok?services.data.filter(s=>project.services?.includes(s.slug)):[];
  return <article className="audio-container audio-section portfolio-detail">
    <Link className="text-action" href="/gallery"><ArrowLeft size={16}/> All installations</Link>
    <header><p className="audio-kicker">{project.category_label}</p><h1 className="audio-title">{project.title}</h1>
      {project.vehicle&&<p className="audio-muted">{project.vehicle}</p>}</header>
    <div className="portfolio-detail-layout">
      <div>
        {project.before_image_url?<BeforeAfterViewer before={project.before_image_url} after={project.image_url} title={project.title}/>:
          <div className="portfolio-detail-image"><PortfolioImage src={project.image_url} title={project.title} eager/></div>}
        {project.video_source&&<section className="audio-panel"><h2>Workshop video</h2>
          <VideoPlayback source={project.video_source} title={project.title}/></section>}
        {!project.video_source&&project.video_url?.startsWith("https://")&&<a className="text-action" href={project.video_url} target="_blank" rel="noopener noreferrer">Open workshop video ↗</a>}
      </div>
      <aside className="audio-panel portfolio-detail-summary">
        <p className="audio-kicker">Project details</p><h2>Installation overview</h2>
        {project.description&&<p>{project.description}</p>}
        {equipment.length>0&&<div><h3>Equipment used</h3>{equipment.map(p=><Link className="text-action" key={p.slug} href={`/products/${p.slug}`}>{p.name} <ArrowUpRight size={15}/></Link>)}</div>}
        {relatedServices.length>0&&<div><h3>Related services</h3>{relatedServices.map(s=><Link className="text-action" key={s.slug} href={`/services#${s.slug}`}>{s.name} <ArrowUpRight size={15}/></Link>)}</div>}
        <a className="audio-primary" target="_blank" rel="noopener noreferrer" href={whatsappHref(business.whatsapp_number,"Hello Bassaddict Sounds KE, please quote an installation similar to "+project.title+".")}>Request similar installation</a>
      </aside>
    </div>
  </article>;
}
