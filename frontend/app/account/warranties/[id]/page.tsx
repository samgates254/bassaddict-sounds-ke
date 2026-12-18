import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MessageCircle } from "lucide-react";
import { PrintButton } from "@/components/print-button";
import { getMyWarranty } from "@/lib/api/workshop";
import { getBusiness } from "@/lib/api/business";
import { whatsappHref } from "@/lib/whatsapp";

export const metadata = { title: "Warranty document" };

export default async function WarrantyDocument({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^\d{1,10}$/.test(id) || Number(id) < 1) notFound();
  const [result, { business }] = await Promise.all([getMyWarranty(Number(id)), getBusiness()]);
  if (!result.ok && result.status === 404) notFound();
  if (!result.ok) return <p role="alert">This warranty record could not be loaded. Please try again.</p>;
  const w = result.data;
  const support = whatsappHref(business.whatsapp_number,
    `Hello Bassaddict Sounds KE, I need warranty assistance for reference ${w.reference}.`);
  return <section className="warranty-document">
    <div className="warranty-document-actions">
      <Link className="text-action" href="/account/warranties"><ArrowLeft size={16}/> All warranties</Link>
      <PrintButton/>
    </div>
    <article className="warranty-paper">
      <p className="audio-kicker">Bassaddict Sounds KE · Workshop record</p>
      <h1 className="audio-title">Warranty document</h1>
      <h2>{w.product_name}</h2>
      <dl className="warranty-details">
        {[["Reference",w.reference],["Status",w.status_label],["Vehicle",w.vehicle_name],["Serial number",w.serial_number],
          ["Installation date",w.installation_date],["Expiry date",w.expiry_date]].map(([label,value]) =>
          <div key={label}><dt>{label}</dt><dd>{value || "Not recorded"}</dd></div>)}
      </dl>
      <section><h2>Warranty terms</h2><p>{w.terms || "Terms have not been recorded."}</p></section>
      {w.service_history && <section><h2>Warranty service notes</h2><p>{w.service_history}</p></section>}
      {w.vehicle_services.length > 0 && <section><h2>Vehicle service records</h2>
        {w.vehicle_services.map(s => <div className="warranty-service" key={s.id}>
          <strong>{s.performed_on}</strong><p>{s.services}</p>
          {s.equipment && <p>Equipment · {s.equipment}</p>}
          {s.calibration && <p>Calibration · {s.calibration}</p>}
          {s.recommendations && <p>Recommendations · {s.recommendations}</p>}
        </div>)}
      </section>}
    </article>
    <div className="warranty-document-actions">
      <a className="audio-primary" href={support} target="_blank" rel="noopener noreferrer"><MessageCircle size={17}/> Request warranty assistance</a>
    </div>
  </section>;
}
