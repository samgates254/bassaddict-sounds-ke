"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { readAccessToken } from "@/lib/auth/session";
import { getApiUrl } from "@/lib/config";

export async function setNotificationRead(id: number, read: boolean) {
  const token = await readAccessToken();
  let ok = false;
  if (token && Number.isSafeInteger(id) && id > 0 && typeof read === "boolean") {
    try {
      const response = await fetch(`${getApiUrl()}/me/notifications/${id}/`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ read }),
        cache: "no-store",
        signal: AbortSignal.timeout(5000),
      });
      ok = response.ok;
    } catch { /* Show the failure on the notification page. */ }
  }
  revalidatePath("/account/notifications");
  revalidatePath("/account");
  if (!ok) redirect("/account/notifications?error=1");
}
