"use server";

import { revalidatePath } from "next/cache";
import { getApiUrl } from "@/lib/config";
import { readAccessToken } from "@/lib/auth/session";
import type { SavedSystemRecord, SystemDraft } from "@/lib/api/systems";

export async function saveSystemAction(draft:SystemDraft,id?:number):Promise<{ok:boolean;record?:SavedSystemRecord;error?:string}> {
  const token=await readAccessToken();
  if(!token)return {ok:false,error:"Sign in to save this system to your account."};
  if(id!==undefined&&(!Number.isSafeInteger(id)||id<1))return {ok:false,error:"Invalid system."};
  try {
    const response=await fetch(`${getApiUrl()}/me/systems/${id?String(id)+"/":""}`,{
      method:id?"PUT":"POST",headers:{Authorization:`Bearer ${token}`,"Content-Type":"application/json"},
      body:JSON.stringify(draft),cache:"no-store",signal:AbortSignal.timeout(5000),
    });
    if(!response.ok)return {ok:false,error:response.status===400?"Check the vehicle and equipment details.":"Unable to save this system."};
    const record=await response.json() as SavedSystemRecord;
    revalidatePath("/account/systems");
    return {ok:true,record};
  } catch {return {ok:false,error:"Unable to reach the workshop account service."};}
}
export async function deleteSystemAction(formData:FormData):Promise<void>{
  const id=Number(formData.get("id"));
  const token=await readAccessToken();
  if(!token||!Number.isSafeInteger(id)||id<1)return;
  try {
    await fetch(`${getApiUrl()}/me/systems/${id}/`,{method:"DELETE",headers:{Authorization:`Bearer ${token}`},cache:"no-store",signal:AbortSignal.timeout(5000)});
  } catch {return;}
  revalidatePath("/account/systems");
}
