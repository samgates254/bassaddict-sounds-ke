export type VehicleContext={make:string;model:string;year:string;variant:string};
export type VehicleParams=Record<string,string|string[]|undefined>;
export const emptyVehicle:VehicleContext={make:"",model:"",year:"",variant:""};

export function vehicleFromParams(params:VehicleParams):VehicleContext {
  const read=(key:keyof VehicleContext,max:number)=>{
    const value=params[key];
    return (Array.isArray(value)?value[0]:value||"").trim().slice(0,max);
  };
  const year=read("year",10);
  return {make:read("make",100),model:read("model",100),year:/^\d{4}$/.test(year)&&Number(year)>=1900&&Number(year)<=new Date().getFullYear()+1?year:"",variant:read("variant",120)};
}
export function vehicleQuery(vehicle:VehicleContext):string {
  const params=new URLSearchParams();
  for(const key of Object.keys(emptyVehicle) as (keyof VehicleContext)[]){
    if(vehicle[key].trim())params.set(key,vehicle[key].trim());
  }
  return params.toString();
}
const normalized=(s:string)=>s.trim().toLocaleLowerCase("en");
export function fitmentMatch(record:{make:string;model:string;year:number;variant:string},vehicle:VehicleContext):"exact"|"variant-review"|null {
  if(!vehicle.make.trim()||!vehicle.model.trim()||!/^\d{4}$/.test(vehicle.year))return null;
  if(normalized(record.make)!==normalized(vehicle.make)||normalized(record.model)!==normalized(vehicle.model)||String(record.year)!==vehicle.year)return null;
  const a=normalized(record.variant),b=normalized(vehicle.variant);
  if(a===b)return "exact";
  return !a||!b?"variant-review":null;
}
