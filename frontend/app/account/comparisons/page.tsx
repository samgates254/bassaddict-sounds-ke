import Link from "next/link";
import { getMyComparisons } from "@/lib/api/comparisons";
import { SavedComparisonList } from "@/components/saved-comparison-list";

export const metadata = { title: "Saved comparisons" };

export default async function SavedComparisonsPage() {
  const result = await getMyComparisons();
  return <section><p className="audio-kicker">Private workspace</p><h1 className="audio-title">Saved comparisons</h1>
    <p className="audio-muted">Restore equipment comparisons with current catalog information.</p>
    {!result.ok ? <p role="alert">Comparisons could not be loaded. Please try again.</p> :
      <SavedComparisonList records={result.data}/>}
  </section>;
}
