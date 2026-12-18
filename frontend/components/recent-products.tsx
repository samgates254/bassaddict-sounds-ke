"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
export function TrackProduct({slug}:{slug:string}){
 useEffect(()=>{try{const old=JSON.parse(localStorage.getItem("bassaddict_recent_products")||"[]") as string[];localStorage.setItem("bassaddict_recent_products",JSON.stringify([slug,...old.filter(s=>s!==slug)].slice(0,12)));}catch{}},[slug]);
 return null;
}
export function RecentProducts({products}:{products:{slug:string;name:string}[]}){
 const [recent,setRecent]=useState<string[]>([]);
 useEffect(()=>{try{setRecent(JSON.parse(localStorage.getItem("bassaddict_recent_products")||"[]"));}catch{}},[]);
 return <section className="audio-panel"><h2>Recently viewed</h2>{recent.length?<ul>{recent.map(s=>{const p=products.find(p=>p.slug===s);return p?<li key={s}><Link className="text-action" href={"/products/"+s}>{p.name}</Link></li>:null;})}</ul>:<p>No products viewed on this device yet.</p>}</section>;
}
