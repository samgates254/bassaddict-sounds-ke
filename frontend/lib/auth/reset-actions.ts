"use server";
import { apiPost } from "@/lib/api/client";
export async function resetPasswordAction(_old:{message:string;ok:boolean},form:FormData){
 const mode=String(form.get("mode"));
 const password=String(form.get("password")||"");
 if(mode==="confirm"&&password!==String(form.get("confirm")||""))return {ok:false,message:"Passwords do not match."};
 const result=await apiPost(mode==="confirm"?"/auth/password-reset/confirm/":"/auth/password-reset/",
   mode==="confirm"?{uid:form.get("uid"),token:form.get("token"),password}:{email:form.get("email")});
 return {ok:result.ok,message:typeof result.data?.detail==="string"?result.data.detail:"Unable to complete the request. Please try again."};
}
