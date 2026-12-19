"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, X, Search, MessageCircle, ListChecks, UserRound } from "lucide-react";
import { NotificationPanel } from "@/components/notification-panel";
import { SearchPalette } from "@/components/search-palette";
import { useCart } from "@/context/cart-context";
import type { BusinessSettings } from "@/lib/api/types";
import { generalEnquiryMessage, whatsappHref } from "@/lib/whatsapp";

const nav=[["/products","Equipment"],["/build","Audio Studio"],["/sound-lab","Sound Lab"],["/gallery","Gallery"],["/services","Services"],["/fitment","Fitment Guide"],["/tools","Tools"]];
export function Header({business,signedIn,unread}:{business:BusinessSettings;signedIn:boolean;unread:number|null}) {
  const {itemCount,openCart}=useCart();
  const [menu,setMenu]=useState(false);
  const [search,setSearch]=useState(false);
  const path=usePathname();
  useEffect(()=>{setMenu(false);setSearch(false);},[path]);
  useEffect(()=>{const handler=(e:KeyboardEvent)=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){e.preventDefault();setSearch(true);setMenu(false);}if(e.key==="Escape"){setMenu(false);setSearch(false);}};window.addEventListener("keydown",handler);return()=>window.removeEventListener("keydown",handler);},[]);
  const wa=whatsappHref(business.whatsapp_number,generalEnquiryMessage());
  return <header className="premium-header">
    <div className="utility-line"><div className="audio-container"><span>Ground Floor, New Loitoktok House · Luthuli Avenue, Nairobi</span><a href={wa} target="_blank" rel="noopener noreferrer">WhatsApp consultation ↗</a></div></div>
    <div className="audio-container header-main">
      <Link href="/" className="header-logo" aria-label="Bassaddict Sounds KE home"><Image src="/images/brand/bassaddict-logo.png" alt="" width={220} height={86} priority/></Link>
      <nav className="desktop-nav" aria-label="Main navigation">{nav.map(([url,label])=><Link key={url} href={url} aria-current={path.startsWith(url)?"page":undefined}>{label}</Link>)}</nav>
      <div className="header-actions">
        <button aria-label="Search equipment" aria-expanded={search} onClick={()=>{setSearch(!search);setMenu(false);}}><Search size={19}/></button>
        {signedIn&&<NotificationPanel initialUnread={unread}/>}
        <Link href="/account" aria-label="Customer account"><UserRound size={19}/></Link>
        <button className="quote-trigger" aria-label={`Quote brief, ${itemCount} items`} onClick={openCart}><ListChecks size={19}/><span>Quote</span>{itemCount>0&&<b>{itemCount}</b>}</button>
        <button className="menu-trigger" aria-label={menu?"Close navigation":"Open navigation"} aria-expanded={menu} onClick={()=>{setMenu(!menu);setSearch(false);}}>{menu?<X size={21}/>:<Menu size={21}/>}</button>
      </div>
    </div>
    {search&&<SearchPalette close={()=>setSearch(false)}/> }
    {menu&&<nav className="mobile-nav" aria-label="Mobile navigation">{[...nav,["/tools","Audio tools"],["/installation","Request installation"],["/learn","Audio guides"],["/favorites","Saved equipment"],["/account","Account"]].map(([url,label])=><Link key={url} href={url} onClick={()=>setMenu(false)} aria-current={path.startsWith(url)?"page":undefined}>{label}</Link>)}<a href={wa} target="_blank" rel="noopener noreferrer"><MessageCircle size={17}/> WhatsApp consultation</a></nav>}
  </header>;
}
