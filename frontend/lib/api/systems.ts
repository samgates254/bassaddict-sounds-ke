import { apiGet } from "@/lib/api/client";

export type SavedCalculation = {
  kind: "RMS and impedance" | "Impedance network" | "Speaker size conversion" | "Enclosure volume" | "Electrical current estimate";
  summary: string;
};

export type SystemDraft = {
  calculations?: SavedCalculation[];
  name: string;
  garage_vehicle?: number | null;
  existing_equipment?: Partial<Record<"head_unit"|"speakers"|"amplifier"|"subwoofer"|"dsp",string>>;
  installation_space?: string;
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
