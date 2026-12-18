"use client";

import { useActionState } from "react";
import Link from "next/link";
import { verificationAction } from "@/lib/auth/verification-actions";

export function VerificationForm({ uid, token, sent, nextPath }: { uid?: string; token?: string; sent: boolean; nextPath: string }) {
  const [state, action, pending] = useActionState(verificationAction, { message: "", ok: false });
  const confirm = Boolean(uid && token);
  return <div className="audio-panel">
    <p className="audio-muted">{confirm ? "Confirm your email to activate your account." :
      sent ? "Check your inbox for the verification link. You can request another below." :
        "Enter your account email to request a new verification link."}</p>
    {!(confirm && state.ok) && <form action={action}>
      <input type="hidden" name="mode" value={confirm ? "confirm" : "resend"}/>
      <input type="hidden" name="next_path" value={nextPath}/>
      {confirm ? <><input type="hidden" name="uid" value={uid}/><input type="hidden" name="token" value={token}/></> :
        <label className="audio-label">Account email<input name="email" type="email" required autoComplete="email"/></label>}
      <button className="audio-primary" disabled={pending}>{pending ? "Please wait…" : confirm ? "Confirm email" : "Request verification link"}</button>
    </form>}
    {state.message && <p role={state.ok ? "status" : "alert"}>{state.message}</p>}
    <div className="audio-actions">
      {confirm && !state.ok && <Link className="text-action" href="/verify-email">Request another link</Link>}
      <Link className="text-action" href={`/login?next=${encodeURIComponent(nextPath)}`}>Return to sign in</Link>
    </div>
  </div>;
}
