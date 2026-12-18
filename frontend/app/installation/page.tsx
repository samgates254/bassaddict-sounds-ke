import { vehicleFromParams, type VehicleParams } from "@/lib/vehicle-context";
import { InstallationRequest } from "@/components/installation-request";
import { getGarage } from "@/lib/api/garage";
import { getMe } from "@/lib/api/auth";
import { getServices } from "@/lib/api/services";
import { getBusiness } from "@/lib/api/business";
export const metadata={title:"Installation request"};
export default async function InstallationPage({searchParams}:{searchParams:Promise<VehicleParams>}){const [s,{business},me,garage]=await Promise.all([getServices(),getBusiness(),getMe(),getGarage()]);return <InstallationRequest vehicles={garage.ok?garage.data:[]} services={s.ok?s.data:[]} number={business.whatsapp_number} signedIn={me.ok} initialVehicle={vehicleFromParams(await searchParams)} assessment={(await searchParams).assessment==="1"}/>}
