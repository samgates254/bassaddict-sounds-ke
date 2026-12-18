import { ResetForm } from "@/components/reset-form";
export const metadata={title:"Reset password",robots:{index:false}};
export default async function Reset({searchParams}:{searchParams:Promise<{uid?:string;token?:string}>}){
 const p=await searchParams;
 return <section className="audio-container audio-section"><h1 className="audio-title">Reset password</h1><ResetForm uid={p.uid} token={p.token}/></section>;
}
