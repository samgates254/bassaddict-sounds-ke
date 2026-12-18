"use client";

import { useState } from "react";
import Link from "next/link";
import type { SavedCalculation } from "@/lib/api/systems";
import { attachSystemCalculation } from "@/lib/systems/actions";

export type SystemChoiceProps = {
  systems:{id:number;name:string}[];
  signedIn:boolean;
  systemsUnavailable?:boolean;
};

export function AttachSavedCalculation({systems,signedIn,systemsUnavailable,entry,disabled}:SystemChoiceProps & {
  entry:SavedCalculation;disabled:boolean;
}) {
  const [selected,setSelected]=useState("");
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  const [saved,setSaved]=useState(false);
  async function attach(){
    if(!selected||disabled)return;
    setBusy(true);setMessage("");setSaved(false);
    try{
      const result=await attachSystemCalculation(Number(selected),entry);
      if(result.ok){setSaved(true);setMessage("Calculation saved to the selected system.");}
      else setMessage(result.error||"Unable to save calculation.");
    }catch{setMessage("Unable to save calculation. Please try again.");}
    finally{setBusy(false);}
  }
  return <div className="saved-calculation-control">
    {!signedIn?<p><Link className="text-action" href="/login?next=/tools">Sign in</Link> to attach estimates to a saved system.</p>:
      systemsUnavailable?<p role="alert">Saved systems could not be loaded.</p>:
      !systems.length?<p><Link className="text-action" href="/build">Create a sound system</Link> to save calculations.</p>:
      <>
        <label className="audio-label">Saved system
          <select value={selected} onChange={e=>{setSelected(e.target.value);setMessage("");setSaved(false);}}>
            <option value="">Choose a system</option>
            {systems.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </label>
        <button className="audio-outline" disabled={disabled||!selected||busy||saved} onClick={()=>void attach()}>
          {busy?"Saving…":saved?"Saved to system":"Attach to saved system"}
        </button>
        {saved&&<Link className="text-action" href={`/build?system=${selected}`}>Review system</Link>}
      </>}
    <p role="status">{message}</p>
  </div>;
}
