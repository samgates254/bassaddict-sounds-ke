"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, X } from "lucide-react";
import type { Notification } from "@/lib/api/history";
import { loadNotificationCount, loadNotificationPanel, updateNotificationRead } from "@/lib/notification-action";

export function NotificationPanel({ initialUnread }: { initialUnread: number | null }) {
  const path = usePathname();
  const previousPath = useRef(path);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [entries, setEntries] = useState<Notification[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [unread, setUnread] = useState(initialUnread);
  useEffect(() => { setUnread(initialUnread); }, [initialUnread]);
  useEffect(() => {
    let active = true;
    async function refresh() {
      try {
        const count = await loadNotificationCount();
        if (active && count !== null) setUnread(count);
      } catch { /* Retain the last known count while offline. */ }
    }
    if (previousPath.current !== path) {
      previousPath.current = path;
      void refresh();
    }
    window.addEventListener("focus", refresh);
    return () => { active = false; window.removeEventListener("focus", refresh); };
  }, [path]);
  async function load() {
    setLoading(true);
    setError("");
    try {
      const result = await loadNotificationPanel();
      if (result.ok) {
        setEntries(result.notifications);
        setUnread(result.notifications.filter(n => !n.read).length);
      }
      else setError("Notifications could not be loaded. Please try again.");
    } catch { setError("Notifications could not be loaded. Please try again."); }
    finally { setLoading(false); }
  }
  function open() {
    dialog.current?.showModal();
    void load();
  }
  async function toggle(n: Notification) {
    setBusy(n.id);
    setError("");
    try {
      if (await updateNotificationRead(n.id, !n.read)) {
        setEntries(old => old?.map(item => item.id === n.id ? { ...item, read: !n.read } : item) ?? null);
        setUnread(count => count === null ? null : Math.max(0, count + (n.read ? 1 : -1)));
      } else setError("The update could not be saved. Please try again.");
    } catch { setError("The update could not be saved. Please try again."); }
    finally { setBusy(null); }
  }
  return <>
    <button ref={trigger} type="button" className="notification-trigger"
      aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}
      aria-haspopup="dialog" onClick={open}>
      <Bell size={19} aria-hidden="true"/>
      {!!unread && <span className="notification-count" aria-hidden="true">{unread > 99 ? "99+" : unread}</span>}
    </button>
    <dialog ref={dialog} className="notification-panel" aria-labelledby="notification-panel-title"
      onClose={() => trigger.current?.focus()}>
      <div className="notification-panel-heading">
        <div><p className="audio-kicker">My Bassaddict</p><h2 id="notification-panel-title">Notifications</h2></div>
        <button className="audio-outline" aria-label="Close notifications" onClick={() => dialog.current?.close()}><X size={18}/></button>
      </div>
      <div className="notification-panel-content" aria-busy={loading}>
        {loading && <p role="status">Loading workshop updates…</p>}
        {error && <div role="alert"><p>{error}</p><button className="audio-outline" onClick={() => void load()}>Refresh updates</button></div>}
        {!loading && entries && <>
          <p className="audio-muted">{unread} unread {unread === 1 ? "update" : "updates"}</p>
          {entries.length ? entries.slice(0, 5).map(n => <article className="notification-panel-item" key={n.id}>
            <p className="audio-kicker">{n.read ? "Read" : "Unread"}</p>
            <p>{n.message}</p>
            <time dateTime={n.created_at}>{new Date(n.created_at).toLocaleDateString("en-KE", { timeZone: "Africa/Nairobi", dateStyle: "medium" })}</time>
            <div className="audio-actions">
              {n.destination.startsWith("/account/") && <Link className="text-action" href={n.destination} onClick={() => dialog.current?.close()}>View record</Link>}
              <button className="audio-outline" disabled={busy !== null} onClick={() => void toggle(n)}>Mark as {n.read ? "unread" : "read"}</button>
            </div>
          </article>) : <p>No workshop notifications yet.</p>}
        </>}
      </div>
      <div className="notification-panel-footer"><Link className="audio-primary" href="/account/notifications" onClick={() => dialog.current?.close()}>View all notifications</Link></div>
    </dialog>
  </>;
}
