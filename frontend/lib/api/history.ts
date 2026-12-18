import { apiGet } from "@/lib/api/client";
export type ServiceRecord={id:number;vehicle:number|null;vehicle_name:string|null;performed_on:string;services:string;equipment:string;calibration:string;recommendations:string;next_inspection:string|null};
export type Notification={id:number;message:string;destination:string;read:boolean;created_at:string};
export const getHistory=()=>apiGet<ServiceRecord[]>("/me/service-records/",true);
export const getNotifications=()=>apiGet<Notification[]>("/me/notifications/",true);
export const getNotificationCount=()=>apiGet<{unread:number}>("/me/notifications/count/",true);
