export function WiringDiagram({count,connection,label}:{count:number;connection:"series"|"parallel";label:string}){
 const n=Math.max(1,Math.min(16,Math.floor(count)));
 const height=72+n*36;
 const ys=Array.from({length:n},(_,i)=>36+i*36);
 return <figure className="wiring-figure"><svg viewBox={`0 0 240 ${height}`} role="img" aria-label={`${label}: ${n} loads in ${connection}`}>
   <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
   {connection==="series"?<>
     <path d={`M120 14 V${ys[0]-11} M120 ${ys[n-1]+11} V${height-14}`}/>
     {ys.map((y,i)=><g key={y}><rect x="92" y={y-11} width="56" height="22" rx="3"/>
       {i<n-1&&<path d={`M120 ${y+11} V${ys[i+1]-11}`}/>}</g>)}
   </>:<>
     <path d={`M32 14 V${ys[n-1]} H92 M148 ${ys[n-1]} H208 V${height-14}`}/>
     {ys.map(y=><g key={y}><path d={`M32 ${y} H92 M148 ${y} H208`}/><rect x="92" y={y-11} width="56" height="22" rx="3"/></g>)}
   </>}
   </g>
   <g fill="currentColor" fontSize="12" textAnchor="middle">
     {ys.map((y,i)=><text key={y} x="120" y={y+4}>Z{i+1}</text>)}
     <text x={connection==="series"?132:19} y="15">+</text>
     <text x={connection==="series"?132:220} y={height-10}>−</text>
   </g>
 </svg><figcaption>{label} · {connection} connection</figcaption></figure>;
}
