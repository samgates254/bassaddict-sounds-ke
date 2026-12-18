"use client";

import { useState } from "react";
import Link from "next/link";
import type { SavedComparison } from "@/lib/api/comparisons";
import { deleteComparisonAction } from "@/lib/comparisons/actions";

export function SavedComparisonList({ records }: { records: SavedComparison[] }) {
  const [deleted, setDeleted] = useState<number[]>([]);
  const [pending, setPending] = useState<number | null>(null);
  const [error, setError] = useState("");
  const visible = records.filter(record => !deleted.includes(record.id));
  async function remove(id: number) {
    setPending(id);
    setError("");
    try {
      if (await deleteComparisonAction(id)) setDeleted(old => [...old, id]);
      else setError("The comparison could not be deleted. Please try again.");
    } catch { setError("The comparison could not be deleted. Please try again."); }
    finally { setPending(null); }
  }
  return <>
    {error && <p role="alert">{error}</p>}
    {visible.length ? <div className="gallery-cards">{visible.map(record => <article className="audio-panel" key={record.id}>
      <h2>{record.name}</h2><p>{record.products.map(p => p.name).join(" · ") || "Equipment no longer in catalog"}</p>
      {record.products.length < record.slugs.length && <p className="audio-muted">Some equipment is no longer listed.</p>}
      <div className="audio-actions"><Link className="audio-primary" href={`/compare?saved=${record.id}`}>Restore comparison</Link>
        <button className="audio-outline" disabled={pending !== null} onClick={() => void remove(record.id)}>
          {pending === record.id ? "Deleting…" : "Delete comparison"}
        </button>
      </div>
    </article>)}</div> : <div className="audio-panel"><p>No comparisons saved to your account yet.</p><Link className="audio-primary" href="/products">Browse equipment</Link></div>}
  </>;
}
