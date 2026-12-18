import { apiGet } from "@/lib/api/client";

export type SystemDraft = {
  name: string;
  garage_vehicle?: number | null;
  vehicle: {make:string;model:string;year:string;variant:string};
  goal: string;
  budget: string;
  installation: string[];
  items: {slug:string;quantity:number}[];
  notes: string;
};
export type SavedSystemRecord = SystemDraft & {id:number;updated_at:string};
export const getMySystems=()=>apiGet<SavedSystemRecord[]>("/me/systems/",true);
export const getMySystem=(id:number)=>apiGet<SavedSystemRecord>(`/me/systems/${id}/`,true);
