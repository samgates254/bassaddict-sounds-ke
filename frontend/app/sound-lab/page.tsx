import { SoundLab } from "@/components/sound-lab";
import { getProducts } from "@/lib/api/products";
import { recommendEquipment } from "@/lib/recommendations";
import { soundPresets } from "@/lib/sound-lab";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Sound Lab",
  path: "/sound-lab",
  description: "Explore original reggae, bass, Afrobeat and Wahala sound previews and discover car audio equipment at Bassaddict Sounds KE.",
});

export default async function SoundLabPage({ searchParams }: { searchParams: Promise<{ style?: string }> }) {
  const [catalog, params] = await Promise.all([getProducts(), searchParams]);
  const initialStyle = soundPresets.some(p => p.id === params.style) ? params.style : undefined;
  const products = catalog.ok ? catalog.data : [];
  const recommendations = Object.fromEntries(soundPresets.map(preset => [
    preset.id,
    recommendEquipment(products, {
      goal: preset.goal, budget: "Need Expert Advice", installation: [], verifiedSlugs: [],
    }).slice(0, 3),
  ]));
  return <SoundLab initialStyle={initialStyle} recommendations={recommendations} catalogFallback={catalog.ok && catalog.isFallback === true}/>;
}
