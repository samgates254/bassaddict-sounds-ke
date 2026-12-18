import { apiGet } from "@/lib/api/client";
export type GarageVehicle = {id:number;make:string;model:string;year:number;variant:string;head_unit:string;speakers:string;amplifier:string;subwoofer:string;dsp:string;sound_profile:string;photo_url:string;photo_present:boolean;primary:boolean};
export type Favorite = {id:number;product:string;created_at:string};
export const getGarage=()=>apiGet<GarageVehicle[]>("/me/garage/",true);
export const getFavorites=()=>apiGet<Favorite[]>("/me/favorites/",true);
