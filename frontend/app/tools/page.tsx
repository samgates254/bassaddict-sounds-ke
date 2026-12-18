import { TechnicalCalculators } from "@/components/technical-calculators";
import { AudioMatcher } from "@/components/audio-matcher";
export const metadata={title:"Audio engineering tools"};
export default function ToolsPage(){return <div className="audio-container audio-section"><p className="audio-kicker">Audio Studio</p><h1 className="audio-title">Audio engineering tools</h1><AudioMatcher/><TechnicalCalculators/></div>}
