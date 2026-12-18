import { technicalToolFromParam } from "@/lib/technical-calculations";
import { TechnicalCalculators } from "@/components/technical-calculators";
import { AudioMatcher } from "@/components/audio-matcher";
import { getMe } from "@/lib/api/auth";
import { getMySystems } from "@/lib/api/systems";
export const metadata={title:"Audio engineering tools"};
export default async function ToolsPage({searchParams}:{searchParams:Promise<{calculator?:string|string[]}>}){
 const [params,me]=await Promise.all([searchParams,getMe()]);
 const systems=me.ok?await getMySystems():null;
 const choices=systems?.ok?systems.data.map(({id,name})=>({id,name})):[];
 const calculator=technicalToolFromParam(params.calculator);
 return <div className="audio-container audio-section"><p className="audio-kicker">Audio Studio</p><h1 className="audio-title">Audio engineering tools</h1>
 <AudioMatcher systems={choices} signedIn={me.ok} systemsUnavailable={me.ok&&!systems?.ok}/>
 <TechnicalCalculators initialTool={calculator} systems={choices} signedIn={me.ok} systemsUnavailable={me.ok&&!systems?.ok}/></div>
}
