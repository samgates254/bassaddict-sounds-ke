"use client";

import { useState } from "react";
import Link from "next/link";
import type { SavedSystemRecord } from "@/lib/api/systems";
import { deleteSystemAction, duplicateSystemAction } from "@/lib/systems/actions";

export function SavedSystemList({ records }: { records: SavedSystemRecord[] }) {
  const [created, setCreated] = useState<SavedSystemRecord[]>([]);
  const [deleted, setDeleted] = useState<number[]>([]);
  const [confirm, setConfirm] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const visible = [...created.filter(c => !records.some(r => r.id === c.id)), ...records]
    .filter(r => !deleted.includes(r.id));
  async function remove(id: number) {
    setBusy(true); setError(""); setMessage("");
    try {
      if (await deleteSystemAction(id)) {
        setDeleted(old => [...old, id]); setConfirm(null); setMessage("System draft deleted.");
      } else setError("The draft could not be deleted. Please try again.");
    } catch { setError("The draft could not be deleted. Please try again."); }
    finally { setBusy(false); }
  }
  async function duplicate(id: number) {
    setBusy(true); setError(""); setMessage("");
    try {
      const result = await duplicateSystemAction(id);
      if (result.ok && result.record) {
        setCreated(old => [result.record!, ...old]); setMessage("System duplicated. Open the copy to edit it.");
      } else setError(result.error || "The system could not be duplicated.");
    } catch { setError("The system could not be duplicated. Please try again."); }
    finally { setBusy(false); }
  }
  return <>
    {message && <p role="status">{message}</p>}
    {error && <p role="alert">{error}</p>}
    {visible.length ? <div className="gallery-cards">{visible.map(s => <article className="audio-panel" key={s.id}>
      <p className="audio-kicker">{s.goal}</p><h2>{s.name}</h2>
      <p>{Object.values(s.vehicle).filter(Boolean).join(" ") || "Vehicle to confirm"}</p>
      <p className="audio-muted">{s.budget} · {s.items.length} equipment lines</p>
      <div className="audio-actions">
        <Link className="audio-primary" href={`/build?system=${s.id}`}>Restore in builder</Link>
        <button className="audio-outline" disabled={busy} onClick={() => void duplicate(s.id)}>Duplicate draft</button>
        {confirm === s.id ? <>
          <button className="audio-outline" disabled={busy} onClick={() => void remove(s.id)}>Confirm deletion</button>
          <button className="audio-outline" disabled={busy} onClick={() => setConfirm(null)}>Cancel</button>
        </> : <button className="audio-outline" disabled={busy} onClick={() => setConfirm(s.id)}>Delete draft</button>}
      </div>
    </article>)}</div> : <div className="audio-panel"><p>No systems saved to your account yet.</p><Link className="audio-primary" href="/build">Open builder</Link></div>}
  </>;
}
