import { getHistory } from "@/lib/api/history";
export const metadata={title:"Service history"};
export default async function History(){
 const r=await getHistory();
 return <section><p className="audio-kicker">My Bassaddict</p><h1 className="audio-title">Service history</h1>
 {!r.ok?<p role="alert">History could not be loaded.</p>:r.data.length?r.data.map(s=><article className="audio-panel" key={s.id}>
 <p className="audio-kicker">{s.performed_on}</p><h2>{s.vehicle_name||"Workshop service"}</h2><p>{s.services}</p>
 <dl>{[["Equipment",s.equipment],["Calibration",s.calibration],["Recommendations",s.recommendations],["Next inspection",s.next_inspection]].map(([k,v])=>v?<div key={k}><dt>{k}</dt><dd>{v}</dd></div>:null)}</dl>
 </article>):<p className="audio-panel">No workshop service records yet.</p>}</section>;
}
