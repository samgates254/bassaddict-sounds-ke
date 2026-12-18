"use client";
import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { changePrivateRecord } from "@/lib/garage-actions";
import { useFavorites } from "@/context/favorites-context";
export function FavoriteButton({slug}:{slug:string}) {
  const {favorites:accountFavorites,setFavorites}=useFavorites();
  const [id,setId]=useState<number|undefined>(accountFavorites?.find(f=>f.product===slug)?.id);
  const [guest,setGuest]=useState(false);
  const [message,setMessage]=useState("");
  const [busy,setBusy]=useState(false);
  useEffect(()=>{if(accountFavorites===undefined)try{setGuest((JSON.parse(localStorage.getItem("bassaddict_favorites")||"[]") as string[]).includes(slug));}catch{}},[slug,accountFavorites]);
  async function toggle(){
    setBusy(true);
    if(accountFavorites!==undefined){
      const result=await changePrivateRecord("favorites",id?"DELETE":"POST",{product:slug},id);
      if(!result.ok)setMessage(result.error||"Unable to update favorites.");
      else {if(id){setId(undefined);setFavorites(old=>old?.filter(f=>f.id!==id));}else { // Refresh the server-provided record ID.
        if(result.record){setId(result.record.id);setFavorites(old=>[result.record!,...(old||[])]);}
      }setMessage("Favorite removed.");}
    } else try{
      const list=JSON.parse(localStorage.getItem("bassaddict_favorites")||"[]") as string[];
      const next=guest?list.filter(s=>s!==slug):[...new Set([...list,slug])];
      localStorage.setItem("bassaddict_favorites",JSON.stringify(next));setGuest(!guest);window.dispatchEvent(new Event("bassaddict-favorites"));setMessage(guest?"Favorite removed.":"Saved on this device.");
    }catch{setMessage("Unable to save on this device.");}
    setBusy(false);
  }
  const active=accountFavorites!==undefined?Boolean(id):guest;
  return <><button type="button" className="audio-outline" aria-label={active?"Remove favorite":"Add to favorites"} aria-pressed={active} disabled={busy} onClick={toggle}><Heart size={16} fill={active?"currentColor":"none"}/></button><span className="sr-only" role="status">{message}</span></>;
}
