import { apiGet } from "@/lib/api/client";
import type { VideoSource } from "@/lib/api/types";

export type Fitment = {id:number;make:string;model:string;year:number;variant:string;speaker_sizes:string;mounting:string;head_unit:string;adapters:string;enclosure:string;limitations:string;equipment:string[]};
export type InstallationProject = {id:number;title:string;category:string;category_label:string;description:string;vehicle:string;image_url:string;before_image_url:string;video_url?:string;video_source?:VideoSource|null;services?:string[];equipment:string[]};
export type Warranty = {
  id:number;vehicle_name?: string | null;reference:string;product_name:string;serial_number:string;installation_date:string;expiry_date:string;terms:string;status:string;service_history:string};
export const getFitments=()=>apiGet<Fitment[]>("/fitments/");
export const getInstallations=()=>apiGet<InstallationProject[]>("/installations/");
export const getMyWarranties=()=>apiGet<Warranty[]>("/me/warranties/",true);

export type EquipmentPackage={id:number;title:string;sound_goal:string;description:string;equipment:string[]};
export const getPackages=()=>apiGet<EquipmentPackage[]>("/equipment-packages/");

export type WarrantyDetail = Warranty & {
  status_label: string;
  vehicle_services: import("./history").ServiceRecord[];
};
export const getMyWarranty=(id:number)=>apiGet<WarrantyDetail>(`/me/warranties/${id}/`,true);
