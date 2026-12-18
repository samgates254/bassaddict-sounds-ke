import { readAccessToken } from "@/lib/auth/session";
import { getApiUrl } from "@/lib/config";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const token = await readAccessToken();
  const headers = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };
  if (!token || !/^[1-9]\d*$/.test(id)) return new Response(null, { status: 404, headers });
  try {
    const response = await fetch(`${getApiUrl()}/me/garage/${id}/photo/`, {
      headers: { Authorization: `Bearer ${token}` }, cache: "no-store", signal: AbortSignal.timeout(5000),
    });
    if (!response.ok || response.headers.get("content-type")?.split(";")[0] !== "image/jpeg")
      return new Response(null, { status: 404, headers });
    return new Response(await response.arrayBuffer(), { headers: { ...headers, "Content-Type": "image/jpeg" } });
  } catch {
    return new Response(null, { status: 503, headers });
  }
}
