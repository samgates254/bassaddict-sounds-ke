"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { readAccessToken } from "@/lib/auth/session";
import { getApiUrl } from "@/lib/config";
import { getNotifications, getNotificationCount } from "@/lib/api/history";

export async function loadNotificationCount() {
  const result = await getNotificationCount();
  return result.ok ? result.data.unread : null;
}

export async function loadNotificationPanel() {
  const result = await getNotifications();
  return result.ok ? { ok: true as const, notifications: result.data } : { ok: false as const };
}

export async function updateNotificationRead(id: number, read: boolean) {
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
    } catch { /* The caller displays the failure. */ }
  }
  if (ok) {
    revalidatePath("/account/notifications");
    revalidatePath("/account");
  }
  return ok;
}

export async function setNotificationRead(id: number, read: boolean) {
  if (!await updateNotificationRead(id, read)) redirect("/account/notifications?error=1");
  revalidatePath("/", "layout");
}
