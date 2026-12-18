import Link from "next/link";
import { getMyComparisons } from "@/lib/api/comparisons";
import { deleteComparisonAction } from "@/lib/comparisons/actions";

export const metadata = { title: "Saved comparisons" };

export default async function SavedComparisonsPage() {
  const result = await getMyComparisons();
  return <section><p className="audio-kicker">Private workspace</p><h1 className="audio-title">Saved comparisons</h1>
    <p className="audio-muted">Restore equipment comparisons with current catalog information.</p>
    {!result.ok ? <p role="alert">Comparisons could not be loaded. Please try again.</p> :
      result.data.length ? <div className="gallery-cards">{result.data.map(record => <article className="audio-panel" key={record.id}>
        <h2>{record.name}</h2><p>{record.products.map(p => p.name).join(" · ") || "Equipment no longer in catalog"}</p>
        {record.products.length < record.slugs.length && <p className="audio-muted">Some equipment is no longer listed.</p>}
        <div className="audio-actions"><Link className="audio-primary" href={`/compare?saved=${record.id}`}>Restore comparison</Link>
          <form action={deleteComparisonAction}><input name="id" type="hidden" value={record.id}/><button className="audio-outline">Delete comparison</button></form>
        </div>
      </article>)}</div> : <div className="audio-panel"><p>No comparisons saved to your account yet.</p><Link className="audio-primary" href="/products">Browse equipment</Link></div>}
  </section>;
}
