import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Bell, CarFront, ClipboardList, Columns3, FileText, Heart, Layers3, ShieldCheck, Wrench } from "lucide-react";
import { getMe } from "@/lib/api/auth";
import { getMyEnquiries } from "@/lib/api/enquiries";
import { getGarage, getFavorites } from "@/lib/api/garage";
import { getMySystems } from "@/lib/api/systems";
import { getMyComparisons } from "@/lib/api/comparisons";
import { getMyQuoteBriefs } from "@/lib/api/quote-briefs";
import { getMyWarranties } from "@/lib/api/workshop";
import { getNotifications, getHistory } from "@/lib/api/history";
import { enquiryTypeLabel, formatWhen, statusLabel } from "@/lib/format";
import { RecentProducts } from "@/components/recent-products";
import { getProducts } from "@/lib/api/products";

export const metadata: Metadata = { title: "My Bassaddict" };

export default async function AccountPage() {
  const me = await getMe();
  if (!me.ok) return null;
  const [garage, systems, comparisons, quotes, favorites, enquiries, warranties, notifications, products, history] = await Promise.all([
    getGarage(), getMySystems(), getMyComparisons(), getMyQuoteBriefs(), getFavorites(), getMyEnquiries(), getMyWarranties(), getNotifications(), getProducts(), getHistory(),
  ]);
  const requests = enquiries.ok ? enquiries.data.filter(e => e.enquiry_type === "INSTALLATION") : null;
  const unread = notifications.ok ? notifications.data.filter(n => !n.read) : null;
  const today = new Intl.DateTimeFormat("sv-SE", { timeZone: "Africa/Nairobi", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  const inspections = history.ok ? history.data.filter(record => record.next_inspection && record.next_inspection >= today)
    .sort((a, b) => (a.next_inspection || "").localeCompare(b.next_inspection || "")) : [];
  const installed = warranties.ok ? warranties.data : [];
  const cards = [
    { label: "My Garage", count: garage.ok ? garage.data.length : null, href: "/account/garage", icon: CarFront, detail: "Registered vehicles" },
    { label: "Saved systems", count: systems.ok ? systems.data.length : null, href: "/account/systems", icon: Layers3, detail: "Audio plans" },
    { label: "Quote briefs", count: quotes.ok ? quotes.data.length : null, href: "/account/quotes", icon: FileText, detail: "Saved quotations" },
    { label: "Comparisons", count: comparisons.ok ? comparisons.data.length : null, href: "/account/comparisons", icon: Columns3, detail: "Saved comparisons" },
    { label: "Favorites", count: favorites.ok ? favorites.data.length : null, href: "/account/favorites", icon: Heart, detail: "Saved equipment" },
    { label: "Installations", count: requests?.length ?? null, href: "/account/installations", icon: Wrench, detail: "Workshop requests" },
    { label: "Warranties", count: warranties.ok ? warranties.data.length : null, href: "/account/warranties", icon: ShieldCheck, detail: "Private records" },
    { label: "Service history", count: history.ok ? history.data.length : null, href: "/account/history", icon: Wrench, detail: "Workshop records" },
    { label: "Notifications", count: unread?.length ?? null, href: "/account/notifications", icon: Bell, detail: "Unread updates" },
  ];
  const latest = enquiries.ok ? enquiries.data[0] : undefined;
  return <div className="account-overview">
    <section className="account-welcome">
      <p className="audio-kicker">Your audio workspace</p>
      <h1>{me.data.first_name.trim() ? `Welcome, ${me.data.first_name.trim()}` : "Welcome back"}</h1>
      <p>Manage your vehicles, sound system plans and workshop records in one place.</p>
      <div className="audio-actions">
        <Link className="audio-primary" href="/build">Build a sound system <ArrowRight size={17}/></Link>
        <Link className="audio-outline" href="/account/garage">Open My Garage</Link>
      </div>
    </section>
    <section aria-labelledby="workspace-heading">
      <div className="account-section-heading"><p className="audio-kicker">At a glance</p><h2 id="workspace-heading">Your workspace</h2></div>
      <div className="account-stat-grid">{cards.map(({ label, count, href, icon: Icon, detail }) =>
        <Link href={href} className="account-stat" key={href}>
          <div className="account-stat-top"><Icon size={21} aria-hidden="true"/><ArrowRight size={16} aria-hidden="true"/></div>
          <strong>{count === null ? "—" : count}</strong><span>{label}</span><small>{count === null ? "Unavailable" : detail}</small>
        </Link>
      )}</div>
    </section>
    <section className="account-activity">
      <div className="account-section-heading"><p className="audio-kicker">Workshop</p><h2>Latest enquiry</h2></div>
      {!enquiries.ok ? <p role="alert">Enquiries could not be loaded.</p> : latest ?
        <div className="account-activity-card"><ClipboardList size={22} aria-hidden="true"/><div>
          <h3>{enquiryTypeLabel(latest.enquiry_type)}</h3><p>{formatWhen(latest.created_at)} · {statusLabel(latest.status)}</p>
          <p className="line-clamp-3 whitespace-pre-wrap">{latest.message}</p>
        </div></div> : <p>No enquiries yet. Prepare a system brief to discuss with the workshop.</p>}
      <Link className="text-action" href="/account/enquiries">View all enquiries <ArrowRight size={16}/></Link>
    </section>
    <section className="account-activity">
      <div className="account-section-heading"><p className="audio-kicker">Vehicle care</p><h2>Installed equipment</h2></div>
      {!warranties.ok ? <p role="alert">Equipment records could not be loaded.</p> : installed.length ?
        <div className="account-record-list">{installed.slice(0, 3).map(record => <Link key={record.id} href={`/account/warranties/${record.id}`}>
          <strong>{record.product_name}</strong><span>{record.vehicle_name || "Vehicle not recorded"} · Installed {record.installation_date}</span>
        </Link>)}</div> : <p>No workshop warranty equipment records yet.</p>}
      <Link className="text-action" href="/account/warranties">View warranty records <ArrowRight size={16}/></Link>
    </section>
    <section className="account-activity">
      <div className="account-section-heading"><p className="audio-kicker">Workshop schedule</p><h2>Maintenance reminders</h2></div>
      {!history.ok ? <p role="alert">Service history could not be loaded.</p> : inspections.length ?
        <div className="account-record-list">{inspections.slice(0, 3).map(record => <Link key={record.id} href="/account/history">
          <strong>Inspection · {record.next_inspection}</strong><span>{record.vehicle_name || "Workshop service"}</span>
        </Link>)}</div> : <p>No upcoming workshop inspections are recorded.</p>}
      <Link className="text-action" href="/account/history">View service history <ArrowRight size={16}/></Link>
    </section>
    <RecentProducts products={products.ok ? products.data : []}/>
  </div>;
}
