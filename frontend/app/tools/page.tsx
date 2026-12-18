import { technicalToolFromParam } from "@/lib/technical-calculations";
import { TechnicalCalculators } from "@/components/technical-calculators";
import { AudioMatcher } from "@/components/audio-matcher";
export const metadata={title:"Audio engineering tools"};
export default async function ToolsPage({searchParams}:{searchParams:Promise<{calculator?:string|string[]}>}){
 const calculator=technicalToolFromParam((await searchParams).calculator);return <div className="audio-container audio-section"><p className="audio-kicker">Audio Studio</p><h1 className="audio-title">Audio engineering tools</h1><AudioMatcher/><TechnicalCalculators initialTool={calculator}/></div>}
