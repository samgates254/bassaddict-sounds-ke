import { vehicleFromParams, type VehicleParams } from "@/lib/vehicle-context";
import { SystemBuilder } from "@/components/system-builder";
import { getProducts } from "@/lib/api/products";
import { getMe } from "@/lib/api/auth";
import { getGarage } from "@/lib/api/garage";
import { getMySystem } from "@/lib/api/systems";
import { getPackages } from "@/lib/api/workshop";
import { getFitments } from "@/lib/api/workshop";
import { getBusiness } from "@/lib/api/business";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({title:"Audio System Builder",path:"/build",description:"Plan a car audio system and request a workshop quotation."});
export default async function BuildPage({searchParams}:{searchParams:Promise<VehicleParams>}) {
  const [products,{business},params,fitments,me]=await Promise.all([getProducts(),getBusiness(),searchParams,getFitments(),getMe()]);
  const packages=await getPackages();
  const garage=me.ok?await getGarage():null;
  const selected=garage?.ok?garage.data.find(v=>v.id===Number(params.vehicle)):undefined;
  const id=Number(params.system);
  const saved=me.ok&&Number.isSafeInteger(id)&&id>0?await getMySystem(id):null;
  return <SystemBuilder packages={packages.ok?packages.data:[]} garageVehicles={garage?.ok?garage.data:[]} initialGarage={selected} products={products.ok?products.data:[]} whatsappNumber={business.whatsapp_number} initialGoal={typeof params.goal==="string"?params.goal:""} initialVehicle={vehicleFromParams(params)} fitments={fitments.ok?fitments.data:[]} restoreOnLoad={params.restore==="1"} signedIn={me.ok} initialSystem={saved?.ok?saved.data:undefined} systemUnavailable={Boolean(params.system&&!saved?.ok)}/>;
}
