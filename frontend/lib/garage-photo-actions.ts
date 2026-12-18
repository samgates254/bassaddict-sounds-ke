"use server";

import { revalidatePath } from "next/cache";
import { readAccessToken } from "@/lib/auth/session";
import { getApiUrl } from "@/lib/config";

export async function changeGaragePhoto(id: number, photo: FormData | null): Promise<{ ok: boolean; error?: string }> {
  const token = await readAccessToken();
  if (!token || !Number.isSafeInteger(id) || id < 1) return { ok: false, error: "Sign in to manage vehicle photos." };
  if (photo) {
    const file = photo.get("photo");
    if (!(file instanceof File) || !file.size || file.size > 5 * 1024 * 1024)
      return { ok: false, error: "Choose a JPEG, PNG or WebP image under 5 MB." };
  }
  try {
    const response = await fetch(`${getApiUrl()}/me/garage/${id}/photo/`, {
      method: photo ? "POST" : "DELETE",
      headers: { Authorization: `Bearer ${token}` },
      ...(photo ? { body: photo } : {}),
      cache: "no-store", signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) {
      const data = await response.json().catch(() => null);
      return { ok: false, error: typeof data?.detail === "string" ? data.detail : "Unable to update photo." };
    }
    revalidatePath("/account/garage");
    return { ok: true };
  } catch {
    return { ok: false, error: "Photo service unavailable. Try again." };
  }
}
