import { findSpec } from "./specifications.ts";
export function quoteSpecs(specifications:unknown):{rms?:string;impedance?:string}{
 const rms=findSpec(specifications,"rms"),impedance=findSpec(specifications,"impedance");
 return {...(rms!=="Unknown"?{rms:rms.slice(0,100)}:{}),...(impedance!=="Unknown"?{impedance:impedance.slice(0,100)}:{})};
}
