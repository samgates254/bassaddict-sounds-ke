import { apiGet } from "@/lib/api/client";

export type Fitment = {id:number;make:string;model:string;year:number;variant:string;speaker_sizes:string;mounting:string;head_unit:string;adapters:string;enclosure:string;limitations:string;equipment:string[]};
export type InstallationProject = {id:number;title:string;category:string;category_label:string;description:string;vehicle:string;image_url:string;before_image_url:string;equipment:string[]};
export type Warranty = {reference:string;product_name:string;serial_number:string;installation_date:string;expiry_date:string;terms:string;status:string;service_history:string};
export const getFitments=()=>apiGet<Fitment[]>("/fitments/");
export const getInstallations=()=>apiGet<InstallationProject[]>("/installations/");
export const getMyWarranties=()=>apiGet<Warranty[]>("/me/warranties/",true);
