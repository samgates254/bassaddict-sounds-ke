"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import type { ProductListItem } from "@/lib/api/types";
import { ProductCard } from "@/components/product-card";
import { useFavorites } from "@/context/favorites-context";
export function GuestFavorites({products}:{products:ProductListItem[]}){
 const {favorites}=useFavorites();
 const [guest,setGuest]=useState<string[]>([]);
 useEffect(()=>{const update=()=>{try{setGuest(JSON.parse(localStorage.getItem("bassaddict_favorites")||"[]"));}catch{}};update();window.addEventListener("bassaddict-favorites",update);return()=>window.removeEventListener("bassaddict-favorites",update);},[]);
 const slugs=favorites?.map(f=>f.product)||guest;
 return <><p className="audio-muted">{favorites?"Your private account favorites.":"Saved on this device."}</p>
 {slugs.length?<div className="premium-products">{products.filter(p=>slugs.includes(p.slug)).map(p=><ProductCard product={p} key={p.slug}/>)}</div>:<p className="audio-panel">No favorites yet. Save equipment while browsing.</p>}
 <Link className="audio-primary" href="/products">Explore equipment</Link></>;
}
