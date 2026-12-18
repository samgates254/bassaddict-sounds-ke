import { FitmentGuide } from "@/components/fitment-guide";
import { getFitments } from "@/lib/api/workshop";
import { getBusiness } from "@/lib/api/business";
export const metadata={title:"Vehicle fitment guide"};
export default async function FitmentPage(){const [r,{business}]=await Promise.all([getFitments(),getBusiness()]);return <FitmentGuide records={r.ok?r.data:[]} number={business.whatsapp_number}/>}
