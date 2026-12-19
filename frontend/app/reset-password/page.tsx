import { AuthFrame } from "@/components/auth-frame";
import { ResetForm } from "@/components/reset-form";
export const metadata={title:"Reset password",robots:{index:false}};
export default async function Reset({searchParams}:{searchParams:Promise<{uid?:string;token?:string}>}){
 const p=await searchParams;
 return <AuthFrame title="Reset password" description="Choose a new password for your account."><ResetForm uid={p.uid} token={p.token}/></AuthFrame>;
}
