export type AudioGuide={
  slug:string;title:string;summary:string;sections:{title:string;body:string}[];
  equipment?:string;tool?:{href:string;label:string};references?:{href:string;label:string}[];
};
const wiring={href:"https://www.kicker.com/app/misc/support/tech/tech_papers/docs/SeriesAndParallelSpeakerWiring.pdf",label:"KICKER series and parallel wiring guide"};
const power={href:"https://www.kicker.com/app/misc/support/tech/tech_papers/docs/PeakVsRMS.pdf",label:"KICKER continuous and peak power guide"};
const speakers={href:"https://www.kicker.com/cs-series",label:"KICKER component and coaxial speaker examples"};
const deadening={href:"https://resonixsoundsolutions.com/blogs/resources/sound-deadening-materials-reference-information-guide",label:"ResoNix sound treatment material guide"};
const enclosure={href:"https://www.kicker.com/how-to-build-a-subwoofer-box",label:"KICKER enclosure design guidance"};
const tuning={href:"https://learn.audiofrog.com/illustrated/a-straightforward-stereo-tuning-process-illustrated",label:"Audiofrog stereo tuning process"};
const matcher={href:"/tools#matcher-heading",label:"Open RMS and impedance matcher"};
export const audioGuides:AudioGuide[]=[
 {slug:"rms-versus-peak",title:"RMS versus peak power",summary:"Compare continuous ratings when planning amplifier and speaker pairs.",equipment:"amplifier",tool:matcher,references:[power],sections:[
  {title:"Compare like ratings",body:"Continuous power ratings describe performance under stated test conditions. Peak figures describe brief events and cannot establish a reliable match on their own. Check the manufacturer’s continuous rating and test conditions."},
  {title:"Check the load",body:"An amplifier’s output depends on the load and channel configuration. Compare the speaker rating with the amplifier’s continuous output at the intended impedance. Ask the installer to set gain and protection for the complete system."}]},
 {slug:"understanding-impedance",title:"Understanding impedance",summary:"Learn how nominal speaker loads affect amplifier selection.",equipment:"amplifier",tool:matcher,references:[wiring],sections:[
  {title:"Nominal load",body:"Speaker impedance varies with frequency. The nominal ohm rating is a useful starting point for estimating the load presented to an amplifier."},
  {title:"Check the amplifier limit",body:"Series connections add nominal impedances. Parallel connections lower the total load. Check the amplifier’s minimum stable impedance for the actual channel or bridged configuration with the installer."}]},
 {slug:"voice-coils",title:"Single and dual voice coils",summary:"Understand the wiring options for SVC and DVC subwoofers.",equipment:"subwoofer",tool:matcher,references:[wiring],sections:[
  {title:"Coil arrangements",body:"A single voice coil driver has one winding. A dual voice coil driver has two. Its stated impedance may describe each coil, so check the manufacturer’s terminal diagram."},
  {title:"Plan the final load",body:"Two identical 4 Ω coils give a nominal 8 Ω in series or 2 Ω in parallel. Multiple drivers add another wiring choice. Have the installer verify polarity and amplifier limits before connecting them."}]},
 {slug:"choosing-an-amplifier",title:"Choosing an amplifier",summary:"Plan channels, continuous output and electrical supply.",equipment:"amplifier",tool:matcher,references:[wiring],sections:[
  {title:"Start with the speakers",body:"List the speakers and subwoofers you intend to drive. Check their nominal impedance and continuous power handling, then identify the channels and load the amplifier must support."},
  {title:"Plan the installation",body:"Discuss signal integration, cable sizing, fusing, ventilation and the vehicle’s electrical capacity with the workshop. Bridged operation can have different load limits."}]},
 {slug:"subwoofer-enclosures",title:"Subwoofer enclosures",summary:"Explore sealed and ported designs and the measurements they require.",equipment:"subwoofer",tool:{href:"/tools?calculator=enclosure#calculators",label:"Open enclosure volume calculator"},references:[enclosure],sections:[
  {title:"Sealed and ported",body:"A sealed enclosure encloses the rear of the driver. A ported design uses a tuned opening and requires careful design of volume and port dimensions. Follow the driver manufacturer’s recommendations."},
  {title:"Measure usable space",body:"Internal dimensions determine gross volume. Account for driver, bracing and port displacement when planning net volume. Confirm vehicle clearance and secure mounting with the workshop."}]},
 {slug:"component-and-coaxial",title:"Component and coaxial speakers",summary:"Compare speaker layouts and vehicle mounting considerations.",equipment:"speaker",references:[speakers],sections:[
  {title:"Speaker layout",body:"Coaxial speakers typically mount multiple drivers together. Component sets separate drivers and commonly include a crossover, giving the installer more placement options."},
  {title:"Fitment checks",body:"Check mounting depth, adapter requirements and clearance behind trim. Factory audio systems can require integration hardware. Use the fitment guide to find workshop-verified records for your vehicle."}]},
 {slug:"dsp-tuning",title:"DSP tuning",summary:"Understand equalization, crossovers and time alignment.",equipment:"DSP",tool:{href:"/build?goal=Sound%20Quality",label:"Plan a sound-quality system"},references:[tuning],sections:[
  {title:"What a DSP adjusts",body:"A digital signal processor can apply equalization, crossover filters and timing adjustments. The appropriate settings depend on driver placement, cabin acoustics and the system’s signal path."},
  {title:"Measure and listen",body:"An installer can measure the response at the listening position and adjust the system for the intended seats and sound goals. Confirm safe operating ranges for each driver."}]},
 {slug:"sound-quality-and-output",title:"Sound quality and output",summary:"Choose a listening goal that fits your vehicle and use.",equipment:"component",tool:{href:"/build",label:"Choose a sound goal in the builder"},references:[tuning],sections:[
  {title:"Listening priorities",body:"Sound quality emphasizes clarity and imaging. High-output systems prioritize achievable loudness. Both depend on speaker placement, amplification and installation."},
  {title:"Describe your priorities",body:"Tell the workshop what you listen to, where you sit and whether you prefer deeper bass or balanced vocals. Discuss listening levels and electrical requirements before selecting equipment."}]},
 {slug:"sound-deadening",title:"Sound deadening",summary:"Identify panel vibration and plan safe treatment.",references:[deadening],tool:{href:"/services",label:"Explore workshop services"},sections:[
  {title:"Identify the noise",body:"Damping materials can reduce vibration in panels. Different noises can come from trim, loose fittings or the vehicle itself, so identify the source before choosing treatment."},
  {title:"Protect vehicle systems",body:"Ask the installer about material placement, drainage, wiring and airbag clearances. The right treatment depends on the vehicle and the source of the vibration."}]},
 {slug:"planning-a-system",title:"Planning a complete system",summary:"Turn listening goals and a budget into a workshop brief.",tool:{href:"/build",label:"Open the system builder"},references:[wiring],sections:[
  {title:"Start with the vehicle",body:"Record the make, model, year, trim and existing equipment. Note available installation space and any factory controls you want to retain."},
  {title:"Build a brief",body:"Choose a sound goal and budget, then list the speakers, amplification, wiring and mounting hardware you may need. The workshop can verify fitment, power requirements and final pricing."}]},
 {slug:"before-installation",title:"Before installation",summary:"Questions to ask when requesting a workshop appointment.",tool:{href:"/installation",label:"Request an installation"},sections:[
  {title:"Discuss integration",body:"Ask about mounting adapters, factory controls, wiring protection and tuning. Share existing modifications and any vehicle features that must remain operational."},
  {title:"Confirm the work",body:"Request a written equipment and labour quote, discuss the expected appointment process and ask which warranty terms apply. The workshop confirms your requested date."}]},
];

export function findAudioGuide(slug:string){return audioGuides.find(guide=>guide.slug===slug);}

export const guideTopics = ["Audio fundamentals", "System planning", "Installation & tuning"] as const;
export type GuideTopic = typeof guideTopics[number];
const topics: Record<string, GuideTopic> = {
  "rms-versus-peak":"Audio fundamentals", "understanding-impedance":"Audio fundamentals",
  "voice-coils":"Audio fundamentals", "component-and-coaxial":"Audio fundamentals",
  "sound-quality-and-output":"System planning", "choosing-an-amplifier":"System planning",
  "planning-a-system":"System planning", "subwoofer-enclosures":"System planning",
  "dsp-tuning":"Installation & tuning", "sound-deadening":"Installation & tuning",
  "before-installation":"Installation & tuning",
};
export function guideTopic(slug:string):GuideTopic {
  return topics[slug]||"System planning";
}
export function filterAudioGuides(query:string,topic:string):AudioGuide[] {
  const words=query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return audioGuides.filter(g=>(!topic||guideTopic(g.slug)===topic)&&
    words.every(word=>[g.title,g.summary,guideTopic(g.slug),...g.sections.flatMap(s=>[s.title,s.body])].join(" ").toLowerCase().includes(word)));
}
export function relatedAudioGuides(guide:AudioGuide):AudioGuide[] {
  return audioGuides.filter(g=>g.slug!==guide.slug).sort((a,b)=>
    Number(guideTopic(b.slug)===guideTopic(guide.slug))-Number(guideTopic(a.slug)===guideTopic(guide.slug))||
    Number(b.equipment===guide.equipment&&!!b.equipment)-Number(a.equipment===guide.equipment&&!!a.equipment)).slice(0,3);
}

const checklists:Record<string,string[]> = {
  "rms-versus-peak":["Find the continuous rating on the speaker specification sheet.","Record the amplifier rating at the intended load and channel configuration.","Ask the installer to confirm gain setting and protection."],
  "understanding-impedance":["Record the nominal impedance for each driver.","Check whether the amplifier rating applies per channel or bridged.","Ask the workshop to confirm the final wiring and minimum stable load."],
  "voice-coils":["Confirm whether each driver has one or two voice coils.","Record the impedance per coil from the manufacturer’s documentation.","Discuss the intended coil and driver connections with the installer."],
  "choosing-an-amplifier":["List the speakers and channels to be driven.","Check the continuous output rating at the intended load.","Discuss power supply, cable protection and ventilation with the workshop."],
  "subwoofer-enclosures":["Measure the space available without blocking vehicle access.","Check the driver manufacturer’s enclosure recommendations.","Allow for driver, port and bracing displacement where applicable."],
  "component-and-coaxial":["Check the available mounting locations and depth.","Identify any factory amplifier or integration requirements.","Ask the workshop about adapters and safe tweeter placement."],
  "dsp-tuning":["Describe the listening positions you want to prioritize.","List the factory signal sources and any existing processors.","Ask what measurements and final settings the workshop will provide."],
  "sound-quality-and-output":["Describe your listening priorities and typical volume.","Identify seats or listening positions that matter most.","Discuss electrical capacity and installation constraints."],
  "sound-deadening":["Note where and when the unwanted vibration occurs.","Ask the workshop to identify the source of the noise.","Confirm drainage, wiring and safety clearances before treatment."],
  "planning-a-system":["Record the vehicle make, model, year and variant.","List existing equipment and features you want to retain.","Set a budget range and request a complete equipment and labour quote."],
  "before-installation":["Write down the services and equipment you want reviewed.","Share existing modifications and factory features to retain.","Confirm the quote, requested date and applicable warranty terms with the workshop."],
};
export function guideChecklist(slug:string):string[] { return checklists[slug]||[]; }
