import { getGarage } from "@/lib/api/garage";
import { GarageManager } from "@/components/garage-manager";
export const metadata={title:"My Garage"};
export default async function GaragePage(){
 const result=await getGarage();
 return <section><p className="audio-kicker">My Bassaddict</p><h1 className="audio-title">My Garage</h1>
 {result.ok?<GarageManager vehicles={result.data}/>:<p role="alert">Garage could not be loaded.</p>}</section>;
}
