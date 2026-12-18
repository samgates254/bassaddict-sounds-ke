import Link from "next/link";
import { getMyEnquiries } from "@/lib/api/enquiries";
import { formatWhen, statusLabel } from "@/lib/format";
export const metadata={title:"Installation requests"};
export default async function MyInstallations({searchParams}:{searchParams:Promise<{vehicle?:string}>}){
  const {vehicle}=await searchParams;
  const result=await getMyEnquiries();
  const requests=result.ok?result.data.filter(e=>e.enquiry_type==="INSTALLATION"&&(!vehicle||String(e.garage_vehicle)===vehicle)):[];
  return <section><p className="audio-kicker">Customer account</p><h1 className="audio-title">Installation requests</h1>
    <p className="audio-muted">Requests await workshop confirmation.</p>
    {vehicle&&<Link className="text-action" href="/account/installations">Show all installation requests</Link>}
    {!result.ok?<p role="alert">Requests could not be loaded.</p>:requests.length?<div className="gallery-cards">{requests.map(r=><article className="audio-panel" key={r.id}>
      <p className="audio-kicker">{statusLabel(r.status)}</p><h2>{r.vehicle||"Vehicle to confirm"}</h2>
      <p className="audio-muted">{formatWhen(r.created_at)}</p><p className="whitespace-pre-wrap">{r.message}</p>
      {r.owner_response&&<p className="whitespace-pre-wrap">{r.owner_response}</p>}
    </article>)}</div>:<div className="audio-panel"><p>No installation requests saved yet.</p></div>}
    <Link className="audio-primary mt-4" href="/installation">Request installation</Link>
  </section>;
}
