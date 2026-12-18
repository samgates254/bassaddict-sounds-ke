import { getBusiness } from "@/lib/api/business";
import { CompareView } from "@/components/compare-view";
export const metadata = {title:"Compare equipment", robots:{index:false,follow:false}};
export default async function ComparePage() {
  const {business}=await getBusiness();
  return <div className="audio-container audio-section"><CompareView whatsappNumber={business.whatsapp_number}/></div>;
}
