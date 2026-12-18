"use client";
import { useActionState } from "react";
import { updateProfile } from "@/lib/auth/profile-action";
import type { User } from "@/lib/api/types";
export function ProfileForm({user}:{user:User}){
 const [state,action,pending]=useActionState(updateProfile,{ok:false,message:""});
 return <form action={action} className="audio-panel"><p>Email · {user.email}</p>
 <div className="audio-fields">{([["first_name","First name",150],["last_name","Last name",150],["phone","Phone",20]] as const).map(([k,label,max])=><label key={k}>{label}<input name={k} maxLength={max} defaultValue={user[k]} type={k==="phone"?"tel":"text"}/></label>)}</div>
 <button className="audio-primary" disabled={pending}>Save profile</button><p role="status">{state.message}</p></form>;
}
