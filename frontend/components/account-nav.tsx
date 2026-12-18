"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, ClipboardList, FileText, Gauge, Heart, History, Layers3, ShieldCheck, UserRound, Wallet, Wrench, CarFront, Columns3 } from "lucide-react";

const groups = [
  { label: "Workspace", links: [
    { href: "/account", label: "Overview", icon: Gauge },
    { href: "/account/garage", label: "My Garage", icon: CarFront },
    { href: "/account/systems", label: "Saved systems", icon: Layers3 },
    { href: "/account/quotes", label: "Saved quote briefs", icon: FileText },
    { href: "/account/comparisons", label: "Saved comparisons", icon: Columns3 },
    { href: "/account/favorites", label: "Favorite equipment", icon: Heart },
  ] },
  { label: "Workshop", links: [
    { href: "/account/enquiries", label: "Enquiries", icon: ClipboardList },
    { href: "/account/installations", label: "Installations", icon: Wrench },
    { href: "/account/warranties", label: "Warranties", icon: ShieldCheck },
    { href: "/account/history", label: "Service history", icon: History },
    { href: "/account/prices", label: "Private prices", icon: Wallet },
  ] },
  { label: "Account", links: [
    { href: "/account/notifications", label: "Notifications", icon: Bell },
    { href: "/account/profile", label: "Profile", icon: UserRound },
  ] },
];

export function AccountNav() {
  const pathname = usePathname();
  const current = groups.flatMap(group => group.links).find(link => link.href === pathname);
  function links(mobile = false) {
    return <>{groups.map(group => <div className="account-nav-group" key={group.label}>
      <p>{group.label}</p>
      {group.links.map(({ href, label, icon: Icon }) => {
        const content = <><Icon size={18} aria-hidden="true"/>{label}</>;
        const currentPage = pathname === href ? "page" as const : undefined;
        // Native links work before hydration inside the native disclosure.
        return mobile
          ? <a key={href} href={href} aria-current={currentPage}>{content}</a>
          : <Link key={href} href={href} aria-current={currentPage}>{content}</Link>;
      })}
    </div>)}</>;
  }
  return <>
    <nav className="account-sidebar" aria-label="Account">{links()}</nav>
    <details className="account-mobile-nav">
      <summary>Account navigation <span>{current?.label || "Choose a page"}</span></summary>
      <nav aria-label="Mobile account">{links(true)}</nav>
    </details>
  </>;
}
