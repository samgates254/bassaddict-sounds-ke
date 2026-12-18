import Link from "next/link";
import { Bell, ArrowRight } from "lucide-react";
import { getNotifications } from "@/lib/api/history";
import { setNotificationRead } from "@/lib/notification-action";

export const metadata = { title: "Notifications" };
export default async function Notifications({ searchParams }: { searchParams: Promise<{ filter?: string; error?: string }> }) {
  const [result, params] = await Promise.all([getNotifications(), searchParams]);
  const unreadOnly = params.filter === "unread";
  const entries = result.ok ? result.data.filter(n => !unreadOnly || !n.read) : [];
  return <section>
    <p className="audio-kicker">My Bassaddict</p><h1 className="audio-title">Notifications</h1>
    <p className="audio-muted">Workshop updates and reminders for your account.</p>
    <div className="brand-chips" aria-label="Filter notifications">
      <Link href="/account/notifications" aria-current={!unreadOnly ? "page" : undefined}>All updates</Link>
      <Link href="/account/notifications?filter=unread" aria-current={unreadOnly ? "page" : undefined}>Unread</Link>
    </div>
    {params.error === "1" && <p role="alert">The update could not be saved. Please try again.</p>}
    {!result.ok ? <p role="alert">Notifications could not be loaded.</p> : entries.length ?
      <div className="notification-list">{entries.map(n => <article className="audio-panel notification-card" key={n.id} data-unread={!n.read}>
        <Bell size={20} aria-hidden="true"/>
        <div><p className="audio-kicker">{n.read ? "Read" : "Unread"}</p>
          <p>{n.message}</p>
          <time dateTime={n.created_at}>{new Date(n.created_at).toLocaleDateString("en-KE", { timeZone: "Africa/Nairobi", dateStyle: "medium" })}</time>
          <div className="audio-actions">
            {n.destination.startsWith("/account/") && <Link className="text-action" href={n.destination}>View record <ArrowRight size={16}/></Link>}
            <form action={setNotificationRead.bind(null, n.id, !n.read)}>
              <button className="audio-outline">Mark as {n.read ? "unread" : "read"}</button>
            </form>
          </div>
        </div>
      </article>)}</div> :
      <div className="audio-panel"><p>{unreadOnly ? "No unread notifications." : "No workshop notifications yet."}</p></div>}
  </section>;
}
