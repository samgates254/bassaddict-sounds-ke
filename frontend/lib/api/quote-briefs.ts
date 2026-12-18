import { apiGet } from "@/lib/api/client";
import type { QuoteContext } from "@/context/cart-context";

export type QuoteBriefDraft = {
  name: string;
  items: { slug: string; quantity: number }[];
  context: QuoteContext;
  notes: string;
};
export type SavedQuoteBrief = QuoteBriefDraft & { id: number; updated_at: string };
export const getMyQuoteBriefs = () => apiGet<SavedQuoteBrief[]>("/me/quote-briefs/", true);
