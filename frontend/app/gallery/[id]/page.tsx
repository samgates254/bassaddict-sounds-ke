import { notFound } from "next/navigation";
import Link from "next/link";
import { getInstallations } from "@/lib/api/workshop";
import { getBusiness } from "@/lib/api/business";
import { whatsappHref } from "@/lib/whatsapp";
import { pageMetadata } from "@/lib/seo";
import { BeforeAfterViewer } from "@/components/before-after-viewer";
export async function generateMetadata({params}:{params:Promise<{id:string}>}){
 const {id}=await params;const r=await getInstallations();const p=r.ok?r.data.find(p=>p.id===Number(id)):undefined;
 return pageMetadata({title:p?.title||"Installation portfolio",description:p?.description||"Bassaddict Sounds KE workshop portfolio.",path:"/gallery/"+encodeURIComponent(id)});
}
export default async function Project({params}:{params:Promise<{id:string}>}){
 const {id}=await params;const [r,{business}]=await Promise.all([getInstallations(),getBusiness()]);
 const p=r.ok?r.data.find(p=>p.id===Number(id)):undefined;if(!p)notFound();
 return <article className="audio-container audio-section"><p className="audio-kicker">{p.category_label}</p><h1 className="audio-title">{p.title}</h1>
 {p.before_image_url?<BeforeAfterViewer before={p.before_image_url} after={p.image_url} title={p.title}/>:<img className="gallery-video" src={p.image_url} alt={p.title}/>}<p>{p.vehicle}</p><p>{p.description}</p>
 {p.video_url&&<video className="gallery-video" controls preload="none" src={p.video_url}/>}
 <div className="audio-actions">{p.equipment.map(s=><Link className="text-action" key={s} href={"/products/"+s}>{s}</Link>)}</div>
 <a className="audio-primary" target="_blank" rel="noopener noreferrer" href={whatsappHref(business.whatsapp_number,"Hello Bassaddict Sounds KE, please quote an installation similar to "+p.title+".")}>Request similar installation</a></article>;
}
