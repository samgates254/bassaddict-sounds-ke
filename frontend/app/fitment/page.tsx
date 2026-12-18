import { FitmentGuide } from "@/components/fitment-guide";
import { getFitments } from "@/lib/api/workshop";
import { getBusiness } from "@/lib/api/business";
import { vehicleFromParams, type VehicleParams } from "@/lib/vehicle-context";
export const metadata={title:"Vehicle fitment guide"};
export default async function FitmentPage({searchParams}:{searchParams:Promise<VehicleParams>}){const [r,{business}]=await Promise.all([getFitments(),getBusiness()]);return <FitmentGuide records={r.ok?r.data:[]} number={business.whatsapp_number} initialVehicle={vehicleFromParams(await searchParams)}/>}
