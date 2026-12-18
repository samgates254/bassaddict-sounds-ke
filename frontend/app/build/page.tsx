import { SystemBuilder } from "@/components/system-builder";
import { getProducts } from "@/lib/api/products";
import { getMe } from "@/lib/api/auth";
import { getMySystem } from "@/lib/api/systems";
import { getFitments } from "@/lib/api/workshop";
import { getBusiness } from "@/lib/api/business";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({title:"Audio System Builder",path:"/build",description:"Plan a car audio system and request a workshop quotation."});
export default async function BuildPage({searchParams}:{searchParams:Promise<{goal?:string;restore?:string;system?:string}>}) {
  const [products,{business},params,fitments,me]=await Promise.all([getProducts(),getBusiness(),searchParams,getFitments(),getMe()]);
  const id=Number(params.system);
  const saved=me.ok&&Number.isSafeInteger(id)&&id>0?await getMySystem(id):null;
  return <SystemBuilder products={products.ok?products.data:[]} whatsappNumber={business.whatsapp_number} initialGoal={params.goal} fitments={fitments.ok?fitments.data:[]} restoreOnLoad={params.restore==="1"} signedIn={me.ok} initialSystem={saved?.ok?saved.data:undefined} systemUnavailable={Boolean(params.system&&!saved?.ok)}/>;
}
