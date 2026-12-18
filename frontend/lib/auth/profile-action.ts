"use server";
import { readAccessToken } from "@/lib/auth/session";
import { getApiUrl } from "@/lib/config";
import { revalidatePath } from "next/cache";
export async function updateProfile(_old:{ok:boolean;message:string},form:FormData){
 const token=await readAccessToken();
 if(!token)return {ok:false,message:"Sign in to update your profile."};
 const body={first_name:String(form.get("first_name")||""),last_name:String(form.get("last_name")||""),phone:String(form.get("phone")||"")};
 try{
  const r=await fetch(getApiUrl()+"/auth/profile/",{method:"PATCH",headers:{Authorization:`Bearer ${token}`,"Content-Type":"application/json"},body:JSON.stringify(body),cache:"no-store",signal:AbortSignal.timeout(5000)});
  if(!r.ok)return {ok:false,message:"Check your profile details and try again."};
  revalidatePath("/account/profile");revalidatePath("/account");return {ok:true,message:"Profile updated."};
 }catch{return {ok:false,message:"Account service unavailable."};}
}
