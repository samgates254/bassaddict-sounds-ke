import Link from "next/link";
import { getNotifications } from "@/lib/api/history";
import { markRead } from "@/lib/notification-action";
export const metadata={title:"Notifications"};
export default async function Notifications(){
 const r=await getNotifications();
 return <section><p className="audio-kicker">My Bassaddict</p><h1 className="audio-title">Notifications</h1>
 {!r.ok?<p role="alert">Notifications could not be loaded.</p>:r.data.length?r.data.map(n=><article className="audio-panel" key={n.id}>
 <p className="audio-kicker">{n.read?"Read":"Unread"}</p><p>{n.message}</p>
 {n.destination.startsWith("/account/")&&<Link className="text-action" href={n.destination}>View record</Link>}
 {!n.read&&<form action={markRead.bind(null,n.id)}><button className="audio-outline">Mark as read</button></form>}
 </article>):<p className="audio-panel">No workshop notifications yet.</p>}</section>;
}
