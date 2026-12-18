import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { getMyWarranties } from "@/lib/api/workshop";

export const metadata = { title: "My warranties" };
export default async function WarrantiesPage() {
  const records = await getMyWarranties();
  return <section><p className="audio-kicker">Private records</p><h1 className="audio-title">My warranties</h1>
    <p className="audio-muted">Open a workshop-issued record to view its terms and print a copy.</p>
    {!records.ok ? <p role="alert">Warranty records could not be loaded. Please try again.</p> : records.data.length ?
      <div className="gallery-cards">{records.data.map(w => <article className="audio-panel warranty-card" key={w.id}>
        <p className="audio-kicker"><ShieldCheck size={16} aria-hidden="true"/> {w.status}</p>
        <h2>{w.product_name}</h2>
        <dl>{[["Vehicle", w.vehicle_name], ["Reference", w.reference], ["Installed", w.installation_date], ["Expiry", w.expiry_date]].map(([k,v]) =>
          <div key={k}><dt>{k}</dt><dd>{v || "Not recorded"}</dd></div>)}</dl>
        <Link className="audio-outline" href={`/account/warranties/${w.id}`}>View warranty document <ArrowRight size={16}/></Link>
      </article>)}</div> :
      <div className="audio-panel"><h2>No warranty records yet</h2><p>Contact the workshop if you need help with an installation record.</p></div>}
  </section>;
}
