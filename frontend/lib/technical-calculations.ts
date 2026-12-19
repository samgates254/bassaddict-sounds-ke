export type TechnicalTool=0|1|2|3;
export type SpeakerSizeUnit = "mm" | "in";
export function calculateTechnical(tool:TechnicalTool,values:string[],mode:"series"|"parallel",sizeUnit:SpeakerSizeUnit="mm"):string{
 const finitePositive=(n:number)=>Number.isFinite(n)&&n>0;
 const format=(n:number,unit:string)=>Number.isFinite(n)&&n>0?`${n.toFixed(2)} ${unit}`:"";
 if(tool===0){
  const loads=(values[0]||"").split(",").map(v=>Number(v.trim()));
  if(!loads.length||!loads.every(finitePositive))return "";
  return format(mode==="series"?loads.reduce((a,b)=>a+b,0):1/loads.reduce((a,b)=>a+1/b,0),"Ω");
 }
 const numbers=Array.from({length:4},(_,i)=>values[i]?.trim()?Number(values[i]):NaN);
 if(tool===1)return finitePositive(numbers[0])
  ?sizeUnit==="mm"?format(numbers[0]/25.4,"inches"):format(numbers[0]*25.4,"mm")
  :"";
 if(tool===2){
  const [length,width,height,displacement]=numbers;
  return [length,width,height].every(finitePositive)&&Number.isFinite(displacement)&&displacement>=0
   ?format(length*width*height/1000-displacement,"litres"):"";
 }
 const [power,voltage,efficiency]=numbers;
 return [power,voltage,efficiency].every(finitePositive)&&efficiency<=100
  ?format(power/(voltage*efficiency/100),"A"):"";
}

export function technicalToolFromParam(value:unknown):TechnicalTool {
 const names:Record<string,TechnicalTool>={impedance:0,speaker:1,enclosure:2,current:3};
 return typeof value==="string"&&Object.prototype.hasOwnProperty.call(names,value)?names[value]:0;
}
