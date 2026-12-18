"use server";

import { revalidatePath } from "next/cache";
import { getApiUrl } from "@/lib/config";
import { readAccessToken } from "@/lib/auth/session";
import { getMySystem } from "@/lib/api/systems";
import type { SavedSystemRecord, SystemDraft, SavedCalculation } from "@/lib/api/systems";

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
export async function deleteSystemAction(id:number):Promise<boolean>{
  const token=await readAccessToken();
  if(!token||!Number.isSafeInteger(id)||id<1)return false;
  try {
    const response=await fetch(`${getApiUrl()}/me/systems/${id}/`,{method:"DELETE",headers:{Authorization:`Bearer ${token}`},cache:"no-store",signal:AbortSignal.timeout(5000)});
    if(!response.ok)return false;
  } catch{return false;}
  revalidatePath("/account/systems");
  return true;
}

export async function duplicateSystemAction(id:number):Promise<{ok:boolean;record?:SavedSystemRecord;error?:string}>{
  if(!Number.isSafeInteger(id)||id<1)return {ok:false,error:"Invalid system."};
  const result=await getMySystem(id);
  if(!result.ok)return {ok:false,error:"This system could not be opened."};
  const s=result.data;
  const draft:SystemDraft={
    name:s.name.slice(0,95)+" copy",garage_vehicle:s.garage_vehicle,existing_equipment:s.existing_equipment,
    installation_space:s.installation_space,vehicle:s.vehicle,goal:s.goal,budget:s.budget,
    installation:s.installation,items:s.items,notes:s.notes,calculations:s.calculations,
  };
  return saveSystemAction(draft);
}

export async function attachSystemCalculation(id:number,entry:SavedCalculation):Promise<{ok:boolean;error?:string}>{
  const token=await readAccessToken();
  if(!token||!Number.isSafeInteger(id)||id<1)return {ok:false,error:"Sign in to attach a calculation."};
  try{
    const response=await fetch(`${getApiUrl()}/me/systems/${id}/calculations/`,{
      method:"POST",headers:{Authorization:`Bearer ${token}`,"Content-Type":"application/json"},
      body:JSON.stringify(entry),cache:"no-store",signal:AbortSignal.timeout(5000),
    });
    if(!response.ok)return {ok:false,error:response.status===400?"The calculation could not be saved. Check the system limit and details.":"This system could not be updated."};
    revalidatePath("/account/systems");revalidatePath("/build");
    return {ok:true};
  }catch{return {ok:false,error:"The account service could not be reached."};}
}
