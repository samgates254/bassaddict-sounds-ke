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
      <p className="audio-muted">Requested {formatWhen(r.created_at)}</p>
      {r.requested_service ? <dl className="mt-4 space-y-2 text-sm">
        {[["Service",r.requested_service],["Preferred date",r.preferred_date],["Alternative date",r.alternative_date],
          ["Preferred time",r.preferred_time],["Existing equipment",r.existing_equipment],["New equipment",r.new_equipment]]
          .filter(([,value])=>value).map(([label,value])=><div key={label}><dt className="text-stone-400">{label}</dt><dd className="whitespace-pre-wrap text-white">{value}</dd></div>)}
        {!!r.requested_products?.length&&<div><dt className="text-stone-400">Catalog equipment</dt><dd>{r.requested_products.map(p=>
          <div key={p.slug}>{p.quantity} × {p.name}{p.model_number?" ["+p.model_number+"]":""}</div>)}</dd></div>}
      </dl> : <p className="whitespace-pre-wrap">{r.message}</p>}
      {r.requested_service&&r.message&&<details className="mt-3 text-sm"><summary>Full request and notes</summary><p className="whitespace-pre-wrap">{r.message}</p></details>}
      {r.owner_response&&<p className="whitespace-pre-wrap">{r.owner_response}</p>}
    </article>)}</div>:<div className="audio-panel"><p>No installation requests saved yet.</p></div>}
    <Link className="audio-primary mt-4" href="/installation">Request installation</Link>
  </section>;
}
