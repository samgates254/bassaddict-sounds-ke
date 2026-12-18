import { PrintButton } from "@/components/print-button";
import { getMyWarranties } from "@/lib/api/workshop";
import { getBusiness } from "@/lib/api/business";
import { whatsappHref } from "@/lib/whatsapp";
export const metadata={title:"My warranties"};
export default async function WarrantiesPage(){
  const [records,{business}]=await Promise.all([getMyWarranties(),getBusiness()]);
  return <section><p className="audio-kicker">Private records</p><h1 className="audio-title">My warranties</h1>
    {!records.ok?<p role="alert">Warranty records could not be loaded. Please try again.</p>:records.data.length?<div className="gallery-cards">{records.data.map(w=><article className="audio-panel" key={w.reference}>
      <p className="audio-kicker">{w.status}</p><h2>{w.product_name}</h2><dl>{[["Vehicle",w.vehicle_name],["Reference",w.reference],["Serial number",w.serial_number],["Installation",w.installation_date],["Expiry",w.expiry_date],["Terms",w.terms],["Service history",w.service_history]].map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v||"Not recorded"}</dd></div>)}</dl>
      <PrintButton/><a className="audio-outline" href={whatsappHref(business.whatsapp_number,`Hello Bassaddict Sounds KE, I need warranty support for reference ${w.reference}.`)} target="_blank" rel="noopener noreferrer">Contact workshop</a>
    </article>)}</div>:<div className="audio-panel"><h2>No warranty records yet</h2><p>Contact the workshop if you need help with an installation record.</p></div>}
  </section>
}
