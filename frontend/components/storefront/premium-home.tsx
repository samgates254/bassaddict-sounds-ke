"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, AudioLines, CarFront, ChevronRight, Gauge, MessageCircle, Radio, SlidersHorizontal, Wrench } from "lucide-react";
import type { InstallationProject } from "@/lib/api/workshop";
import type { BusinessSettings, Category, ProductListItem, Service } from "@/lib/api/types";
import { audioGuides } from "@/lib/audio-guides";
import { BrandShowcase } from "@/components/brand-showcase";
import { WorkshopSpotlight } from "@/components/workshop-spotlight";
import { FeaturedPreview } from "@/components/featured-preview";
import { CinematicBackdrop } from "@/components/cinematic-backdrop";
import { ProductCard } from "@/components/product-card";
import { ShowroomFilm } from "@/components/showroom-film";
import { generalEnquiryMessage, whatsappHref } from "@/lib/whatsapp";

const goals = [
  ["Daily Driver","Clear vocals and everyday balance"],
  ["Deep Bass","Low-frequency impact"],
  ["Sound Quality","Detail and accurate imaging"],
  ["High Output","Loud listening with headroom"],
  ["Balanced System","A complete, versatile setup"],
  ["Premium Custom Build","A workshop-designed installation"],
];
export function PremiumHome({business,categories,products,services,catalogFallback,installations}: {installations:InstallationProject[];business:BusinessSettings;categories:Category[];products:ProductListItem[];services:Service[];catalogFallback?:boolean}) {
  const [previewIndex,setPreviewIndex]=useState(0);
  const preferred=products.filter(p=>p.featured && p.primary_image);
  const previews=preferred.length ? preferred : products.filter(p=>p.primary_image);
  const preview=previews[previewIndex % Math.max(1,previews.length)];
  const featured = [...products].sort((a,b)=>Number(b.featured)-Number(a.featured)).slice(0,4);
  const wa = whatsappHref(business.whatsapp_number,generalEnquiryMessage());
  return <div className="premium-home">
    <section className="showroom-hero">
      <div className="showroom-image" aria-hidden="true"/>
      <CinematicBackdrop/>
      <div className="showroom-shade" aria-hidden="true"/>
      <div className="showroom-inner">
        <div className="showroom-copy">
          <p className="audio-kicker"><span className="audio-indicator"/> Nairobi · Automotive audio specialists</p>
          <h1>Find Your Sound.<br/><span>Build Your System.</span></h1>
          <p className="showroom-lede">Specialist car audio equipment, system planning and professional installation. Start with the sound you want.</p>
          <div className="audio-actions">
            <Link className="audio-primary" href="/build">Build Your System <ArrowRight size={19}/></Link>
            <Link className="audio-outline" href="/products">Explore Equipment <ChevronRight size={18}/></Link>
          </div>
          <Link className="hero-consult" href="/gallery">View installations <ChevronRight size={17}/></Link>
          <a className="hero-consult" href={wa} target="_blank" rel="noopener noreferrer"><MessageCircle size={17}/> WhatsApp consultation</a>
        </div>
        {preview && <FeaturedPreview product={preview} index={previewIndex % previews.length} total={previews.length}
          previous={()=>setPreviewIndex(i=>(i-1+previews.length)%previews.length)} next={()=>setPreviewIndex(i=>(i+1)%previews.length)}/>}
        <div className="hero-index"><span>01 / SOUND SHOWROOM</span><div className="wave-bars" aria-hidden="true">{Array.from({length:30},(_,i)=><i key={i} style={{height:`${5+(i*17%24)}px`,animationDelay:`${i*35}ms`}}/>)}</div></div>
      </div>
    </section>
    <ShowroomFilm/>
    {catalogFallback && <p className="audio-container catalog-notice" role="status">Showing the local catalog snapshot. Confirm current availability and specifications with the workshop.</p>}
    <div className="showroom-strip"><div className="audio-container strip-inner">
      <span><Radio size={18}/> Car audio equipment</span><span><SlidersHorizontal size={18}/> System planning</span><span><Wrench size={18}/> Workshop installation</span><span><CarFront size={18}/> Nairobi showroom</span>
    </div></div>
    <section className="audio-container audio-section">
      <div className="section-heading"><div><p className="audio-kicker">Equipment selection</p><h2>Featured equipment</h2></div><Link className="text-action" href="/products">View catalog <ArrowRight size={17}/></Link></div>
      {featured.length ? <div className="premium-products">{featured.map(p=><ProductCard key={p.slug} product={p} whatsappNumber={business.whatsapp_number}/>)}</div> : <p className="audio-muted">Catalog unavailable. Contact the workshop for equipment advice.</p>}
    </section>
    <section className="audio-section section-tinted"><div className="audio-container">
      <div className="section-heading"><div><p className="audio-kicker">Browse the catalog</p><h2>Shop by category</h2></div></div>
      <div className="category-grid bento-categories">{categories.map((c,i)=>{
        const p=products.find(p=>p.category?.slug===c.slug && p.primary_image);
        return <Link className="category-tile" key={c.slug} href={`/categories/${encodeURIComponent(c.slug)}`}>
          <div className="category-image">{p?.primary_image ? <img src={p.primary_image.image_url} alt="" loading="lazy"/> : <AudioLines size={36}/>}</div>
          <div><small>DEPARTMENT {String(i+1).padStart(2,"0")}</small><strong>{c.name}</strong></div><ArrowRight size={19}/>
        </Link>;
      })}</div>
    </div></section>
    <section className="audio-container audio-section">
      <div className="section-heading"><div><p className="audio-kicker">Audio Studio</p><h2>Choose your sound</h2></div><Link className="text-action" href="/build">Open system builder <ArrowRight size={17}/></Link></div>
      <div className="goal-grid">{goals.map(([goal,desc],i)=><Link className="goal-tile" href={`/build?goal=${encodeURIComponent(goal)}`} key={goal}>
        <span className="goal-number">0{i+1}</span><AudioLines size={25}/><strong>{goal}</strong><p>{desc}</p><ArrowRight className="goal-arrow" size={18}/>
      </Link>)}</div>
    </section>
    <section className="audio-section section-tinted"><div className="audio-container">
      <div className="section-heading"><div><p className="audio-kicker">Catalog brands</p><h2>Explore by brand</h2></div></div>
      <BrandShowcase products={products}/>
    </div></section>
    <WorkshopSpotlight/>
    <section className="audio-container audio-section">
      <div className="section-heading"><div><p className="audio-kicker">Workshop</p><h2>Installation &amp; fitment</h2></div></div>
      <div className="workshop-links">
        <Link href="/gallery"><Wrench/><strong>Installation gallery</strong><span>Explore published workshop projects</span><ArrowRight/></Link>
        <Link href="/fitment"><CarFront/><strong>Vehicle fitment guide</strong><span>Check verified vehicle records</span><ArrowRight/></Link>
        <Link href="/tools"><Gauge/><strong>Audio compatibility tools</strong><span>Estimate impedance and RMS load</span><ArrowRight/></Link>
        <Link href="/installation"><SlidersHorizontal/><strong>Request installation</strong><span>Share your preferred dates</span><ArrowRight/></Link>
      </div>
      {installations.length>0&&<div className="gallery-cards">{installations.slice(0,3).map(p=><Link className="audio-panel home-install-card" href={`/gallery/${p.id}`} key={p.id}>
        <img src={p.image_url} alt={p.title} loading="lazy"/><p className="audio-kicker">{p.category_label}</p><h3>{p.title}</h3><p className="audio-muted">{p.vehicle}</p>
      </Link>)}</div>}
      {services.length > 0 && <div className="service-chips">{services.filter(s=>s.featured).map(s=><Link key={s.slug} href="/services">{s.name}</Link>)}</div>}
      <div className="showroom-guides">
        <div className="section-heading"><div><p className="audio-kicker">Knowledge center</p><h2>Audio guides</h2></div><Link className="text-action" href="/learn">All guides <ArrowRight size={17}/></Link></div>
        <div className="showroom-guide-grid">{[audioGuides[0],audioGuides[2],audioGuides[4]].map(guide=><Link key={guide.slug} href={`/learn/${guide.slug}`}><strong>{guide.title}</strong><span>{guide.summary}</span><ArrowRight size={17}/></Link>)}</div>
      </div>
      <div className="showroom-contact"><div><p className="audio-kicker">Visit the showroom</p><h2>Talk to the workshop</h2><p>{business.address}</p></div><a className="audio-primary" href={wa} target="_blank" rel="noopener noreferrer"><MessageCircle size={18}/> WhatsApp {business.whatsapp_number}</a></div>
    </section>
  </div>;
}
