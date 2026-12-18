/** Conceptual illustrations for the guide library. They do not specify installation wiring. */
export function GuideIllustration({slug}:{slug:string}) {
  const wave=slug==="rms-versus-peak"||slug==="sound-quality-and-output"||slug==="dsp-tuning";
  const speaker=slug==="component-and-coaxial"||slug==="voice-coils";
  const enclosure=slug==="subwoofer-enclosures"||slug==="sound-deadening";
  const circuit=slug==="understanding-impedance"||slug==="choosing-an-amplifier";
  const label=wave?"Conceptual audio waveform":speaker?"Speaker driver illustration":enclosure?"Enclosure cross-section illustration":circuit?"Conceptual signal path":"System planning illustration";
  return <div className="guide-illustration" aria-hidden="true">
    <svg viewBox="0 0 320 150" role="img" aria-label={label} fill="none">
      <g stroke="#444b48" strokeWidth="1">
        <path d="M20 30H300M20 60H300M20 90H300M20 120H300M50 15V135M95 15V135M140 15V135M185 15V135M230 15V135M275 15V135"/>
      </g>
      {wave?<g>
        <path d="M22 75H298" stroke="#707a71" strokeDasharray="4 5"/>
        <path d="M22 75C37 75 38 27 55 27S73 123 90 123 109 27 126 27 145 123 162 123 181 27 198 27 217 123 234 123 253 27 270 27 287 75 298 75" stroke="#b4f731" strokeWidth="3"/>
        <path d="M22 27H298M22 123H298" stroke="#b4f731" strokeOpacity=".35" strokeDasharray="5 5"/>
      </g>:speaker?<g>
        <circle cx="160" cy="75" r="57" fill="#242927" stroke="#919b91" strokeWidth="2"/>
        <circle cx="160" cy="75" r="48" stroke="#b4f731" strokeWidth="2"/>
        <circle cx="160" cy="75" r="36" fill="#303633" stroke="#68746a"/>
        <circle cx="160" cy="75" r="15" fill="#171b19" stroke="#a5afa4"/>
        {[0,90,180,270].map(a=><circle key={a} cx={160+53*Math.cos(a*Math.PI/180)} cy={75+53*Math.sin(a*Math.PI/180)} r="2.5" fill="#a5afa4"/>)}
      </g>:enclosure?<g strokeWidth="2" strokeLinejoin="round">
        <path d="M80 46L190 22 244 48 132 73Z" fill="#39413b" stroke="#879287"/>
        <path d="M80 46V106L132 131V73Z" fill="#252b27" stroke="#879287"/>
        <path d="M132 73L244 48V108L132 131Z" fill="#202722" stroke="#b4f731"/>
        <ellipse cx="189" cy="91" rx="27" ry="21" transform="rotate(-12 189 91)" stroke="#b4f731"/>
        <ellipse cx="189" cy="91" rx="15" ry="11" transform="rotate(-12 189 91)" stroke="#879287"/>
      </g>:circuit?<g strokeWidth="2">
        <rect x="30" y="48" width="69" height="54" rx="7" fill="#242927" stroke="#879287"/>
        <rect x="125" y="37" width="70" height="76" rx="7" fill="#242927" stroke="#b4f731"/>
        <path d="M99 75H125M195 75H224" stroke="#b4f731"/>
        <path d="M224 61H238L261 43V107L238 89H224Z" fill="#303633" stroke="#879287"/>
        <path d="M139 50V100M153 50V100M167 50V100M181 50V100" stroke="#68746a"/>
      </g>:<g strokeWidth="2">
        <rect x="54" y="30" width="212" height="90" rx="8" fill="#242927" stroke="#879287"/>
        <path d="M75 53H163M75 70H145M75 87H154" stroke="#879287"/>
        <circle cx="215" cy="75" r="24" stroke="#b4f731"/><circle cx="215" cy="75" r="13" stroke="#879287"/>
      </g>}
    </svg>
  </div>;
}
