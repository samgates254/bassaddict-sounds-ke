import type { BusinessSettings } from "@/lib/api/types";
import { CANONICAL_SITE_URL } from "@/lib/seo";
export function BusinessSchema({business}:{business:BusinessSettings}){
 const data={"@context":"https://schema.org","@type":"LocalBusiness",name:business.business_name,
   url:CANONICAL_SITE_URL,telephone:business.phone,address:business.address,
   ...(business.email?{email:business.email}:{})};
 return <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(data).replace(/</g,"\\u003c")}}/>;
}
