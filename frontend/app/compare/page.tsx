import { getBusiness } from "@/lib/api/business";
import { getMe } from "@/lib/api/auth";
import { getMyComparison, getMyComparisons } from "@/lib/api/comparisons";
import { CompareView } from "@/components/compare-view";

export const metadata = { title: "Compare equipment", robots: { index: false, follow: false } };

export default async function ComparePage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const { saved } = await searchParams;
  const [{ business }, me] = await Promise.all([getBusiness(), getMe()]);
  const [comparisons, selected] = await Promise.all([
    me.ok ? getMyComparisons() : Promise.resolve(null),
    me.ok && saved && /^[0-9]+$/.test(saved) ? getMyComparison(Number(saved)) : Promise.resolve(null),
  ]);
  return <div className="audio-container audio-section"><CompareView whatsappNumber={business.whatsapp_number}
    signedIn={me.ok} accountComparisons={comparisons?.ok ? comparisons.data : []}
    restoredComparison={selected?.ok ? selected.data : undefined} restoreFailed={!!saved && !selected?.ok}/></div>;
}
