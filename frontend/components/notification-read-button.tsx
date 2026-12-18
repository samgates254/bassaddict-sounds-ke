"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { updateNotificationRead } from "@/lib/notification-action";

export function NotificationReadButton({ id, read }: { id: number; read: boolean }) {
  const router = useRouter();
  const [current, setCurrent] = useState(read);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => { setReady(true); }, []);
  useEffect(() => { setCurrent(read); }, [read]);
  async function toggle() {
    setBusy(true);
    setError("");
    try {
      if (await updateNotificationRead(id, !current)) {
        setCurrent(!current);
        router.refresh();
      } else setError("The update could not be saved. Please try again.");
    } catch { setError("The update could not be saved. Please try again."); }
    finally { setBusy(false); }
  }
  return <div>
    <button type="button" className="audio-outline" disabled={!ready || busy} onClick={()=>void toggle()}>
      {busy ? "Saving…" : `Mark as ${current ? "unread" : "read"}`}
    </button>
    {error && <p role="alert">{error}</p>}
  </div>;
}
