"use server";

import { apiPost } from "@/lib/api/client";

export async function verificationAction(_previous: { message: string; ok: boolean }, form: FormData) {
  const confirm = form.get("mode") === "confirm";
  const result = await apiPost(confirm ? "/auth/verify-email/" : "/auth/verify-email/resend/",
    confirm ? { uid: String(form.get("uid") || ""), token: String(form.get("token") || "") }
      : { email: String(form.get("email") || "").trim(), next_path: String(form.get("next_path") || "/account") }, undefined, 15000);
  return {
    ok: result.ok,
    message: typeof result.data?.detail === "string" ? result.data.detail :
      "Unable to complete the request. Check the details and try again.",
  };
}
