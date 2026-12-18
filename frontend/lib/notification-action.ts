"use server";
import { readAccessToken } from "@/lib/auth/session";
import { getApiUrl } from "@/lib/config";
import { revalidatePath } from "next/cache";
export async function markRead(id:number){
 const token=await readAccessToken();
 if(!token||!Number.isSafeInteger(id)||id<1)return;
 await fetch(`${getApiUrl()}/me/notifications/${id}/`,{method:"PATCH",headers:{Authorization:`Bearer ${token}`,"Content-Type":"application/json"},body:"{}",cache:"no-store",signal:AbortSignal.timeout(5000)});
 revalidatePath("/account/notifications");
}
