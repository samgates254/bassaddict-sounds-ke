import { InstallationRequest } from "@/components/installation-request";
import { getMe } from "@/lib/api/auth";
import { getServices } from "@/lib/api/services";
import { getBusiness } from "@/lib/api/business";
export const metadata={title:"Installation request"};
export default async function InstallationPage(){const [s,{business},me]=await Promise.all([getServices(),getBusiness(),getMe()]);return <InstallationRequest services={s.ok?s.data:[]} number={business.whatsapp_number} signedIn={me.ok}/>}
