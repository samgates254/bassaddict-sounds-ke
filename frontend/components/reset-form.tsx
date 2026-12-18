"use client";
import { useActionState } from "react";
import Link from "next/link";
import { resetPasswordAction } from "@/lib/auth/reset-actions";
import { PasswordInput } from "@/components/password-input";
export function ResetForm({uid,token}:{uid?:string;token?:string}){
 const [state,action,pending]=useActionState(resetPasswordAction,{message:"",ok:false});
 const confirm=Boolean(uid&&token);
 return <form className="audio-panel" action={action}><input type="hidden" name="mode" value={confirm?"confirm":"request"}/>
 {confirm?<><input type="hidden" name="uid" value={uid}/><input type="hidden" name="token" value={token}/>
 <label className="audio-label">New password<PasswordInput name="password" autoComplete="new-password" guide/></label>
 <label className="audio-label">Confirm password<PasswordInput name="confirm" autoComplete="new-password"/></label></>:
 <label className="audio-label">Account email<input type="email" name="email" required autoComplete="email"/></label>}
 <button className="audio-primary" disabled={pending}>{confirm?"Set password":"Request reset link"}</button>
 <p role="status">{state.message}</p><Link className="text-action" href="/login">Return to sign in</Link></form>;
}
