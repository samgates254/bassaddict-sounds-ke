"use client";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
export function PasswordInput({name,autoComplete="current-password",invalid=false,guide=false}:{name:string;autoComplete?:string;invalid?:boolean;guide?:boolean}){
 const [visible,setVisible]=useState(false);
 const [value,setValue]=useState("");
 return <span className="password-input"><span><input name={name} type={visible?"text":"password"} autoComplete={autoComplete} required aria-invalid={invalid||undefined} onChange={e=>setValue(e.target.value)}/>
 <button type="button" aria-label={visible?"Hide password":"Show password"} onClick={()=>setVisible(!visible)}>{visible?<EyeOff size={18}/>:<Eye size={18}/>}</button></span>
 {guide&&<small>Password length {value.length} · Use a long, unique password with at least 8 characters.</small>}</span>;
}
