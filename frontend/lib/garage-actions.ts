"use server";
import { revalidatePath } from "next/cache";
import { readAccessToken } from "@/lib/auth/session";
import { getApiUrl } from "@/lib/config";
export async function changePrivateRecord(resource:"garage"|"favorites",method:"POST"|"PATCH"|"DELETE",body:unknown,id?:number):Promise<{ok:boolean;error?:string;record?:{id:number;product:string;created_at:string}}> {
  const token=await readAccessToken();
  if(!token)return {ok:false,error:"Sign in to save account records."};
  if(!["garage","favorites"].includes(resource)||!["POST","PATCH","DELETE"].includes(method)||(method!=="POST"&&(!Number.isSafeInteger(id)||Number(id)<1)))return {ok:false,error:"Invalid request."};
  try {
    const response=await fetch(`${getApiUrl()}/me/${resource}/${method==="POST"?"":id+"/"}`,{
      method,headers:{Authorization:`Bearer ${token}`,"Content-Type":"application/json"},
      ...(method==="DELETE"?{}:{body:JSON.stringify(body)}),cache:"no-store",signal:AbortSignal.timeout(5000)
    });
    if(!response.ok)return {ok:false,error:"Check the details and try again."};
    const record=method==="POST"&&resource==="favorites"?await response.json():undefined;
    revalidatePath("/account/"+resource);
    return {ok:true,record};
  } catch {return {ok:false,error:"Account service unavailable."};}
}
