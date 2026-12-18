"use server";

import { revalidatePath } from "next/cache";
import { getApiUrl } from "@/lib/config";
import { readAccessToken } from "@/lib/auth/session";
import type { QuoteBriefDraft, SavedQuoteBrief } from "@/lib/api/quote-briefs";
import { getProducts } from "@/lib/api/products";
import type { ProductListItem } from "@/lib/api/types";

export async function getQuoteBriefForEdit(id:number):Promise<{record:SavedQuoteBrief;products:ProductListItem[]}|null>{
  const token=await readAccessToken();
  if(!token||!Number.isSafeInteger(id)||id<1)return null;
  try{
    const response=await fetch(`${getApiUrl()}/me/quote-briefs/${id}/`,{
      headers:{Authorization:`Bearer ${token}`},cache:"no-store",signal:AbortSignal.timeout(5000),
    });
    if(!response.ok)return null;
    const record=await response.json() as SavedQuoteBrief;
    if(!record.items.length)return {record,products:[]};
    const catalog=await getProducts();
    if(!catalog.ok||catalog.isFallback)return null;
    const slugs=new Set(record.items.map(i=>i.slug));
    return {record,products:catalog.data.filter(p=>slugs.has(p.slug))};
  }catch{return null;}
}

export async function saveQuoteBrief(draft: QuoteBriefDraft, id?: number): Promise<{
  ok: boolean; record?: SavedQuoteBrief; error?: string; signIn?: boolean;
}> {
  const token=await readAccessToken();
  if(!token)return {ok:false,signIn:true,error:"Sign in to save this brief to your account."};
  if(id!==undefined&&(!Number.isSafeInteger(id)||id<1))return {ok:false,error:"Invalid brief."};
  try {
    const response=await fetch(`${getApiUrl()}/me/quote-briefs/${id?String(id)+"/":""}`,{
      method:id?"PUT":"POST",headers:{Authorization:`Bearer ${token}`,"Content-Type":"application/json"},
      body:JSON.stringify(draft),cache:"no-store",signal:AbortSignal.timeout(5000),
    });
    if(!response.ok)return {ok:false,error:response.status===400?"Check the brief details and current catalog items.":"Unable to save this brief."};
    const record=await response.json() as SavedQuoteBrief;
    revalidatePath("/account/quotes");
    return {ok:true,record};
  }catch{return {ok:false,error:"The account service could not be reached."};}
}

export async function changeQuoteBrief(id:number, name?:string):Promise<boolean> {
  const token=await readAccessToken();
  if(!token||!Number.isSafeInteger(id)||id<1)return false;
  try {
    const response=await fetch(`${getApiUrl()}/me/quote-briefs/${id}/`,{
      method:name===undefined?"DELETE":"PATCH",
      headers:{Authorization:`Bearer ${token}`,"Content-Type":"application/json"},
      body:name===undefined?undefined:JSON.stringify({name}),cache:"no-store",signal:AbortSignal.timeout(5000),
    });
    if(!response.ok)return false;
    revalidatePath("/account/quotes");
    return true;
  }catch{return false;}
}
