import { NextResponse } from "next/server";
import { getProduct } from "@/lib/api/products";

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!/^[a-z0-9-]{1,160}$/.test(slug)) return NextResponse.json({ error: "Invalid product" }, { status: 400 });
  const result = await getProduct(slug);
  if (!result.ok || result.isFallback) return NextResponse.json({ error: "Specifications unavailable" }, { status: 404 });
  return NextResponse.json({ specifications: result.data.specifications ?? null });
}
