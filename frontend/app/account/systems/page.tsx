import Link from "next/link";
import { getMySystems } from "@/lib/api/systems";
import { deleteSystemAction } from "@/lib/systems/actions";
export const metadata={title:"Saved systems"};
export default async function SavedSystemsPage(){
  const result=await getMySystems();
  return <section><p className="audio-kicker">Private drafts</p><h1 className="audio-title">Saved systems</h1>
    <p className="audio-muted">Your system plans are available from your customer account.</p>
    {!result.ok?<p role="alert">Saved systems could not be loaded. Please try again.</p>:result.data.length?
      <div className="gallery-cards">{result.data.map(s=><article className="audio-panel" key={s.id}>
        <p className="audio-kicker">{s.goal}</p><h2>{s.name}</h2>
        <p>{Object.values(s.vehicle).filter(Boolean).join(" ")||"Vehicle to confirm"}</p>
        <p className="audio-muted">{s.budget} · {s.items.length} equipment lines</p>
        <div className="audio-actions"><Link className="audio-primary" href={`/build?system=${s.id}`}>Restore in builder</Link>
        <form action={deleteSystemAction}><input type="hidden" name="id" value={s.id}/><button className="audio-outline">Delete draft</button></form></div>
      </article>)}</div>:<div className="audio-panel"><p>No systems saved to your account yet.</p><Link className="audio-primary" href="/build">Open builder</Link></div>}
  </section>;
}
