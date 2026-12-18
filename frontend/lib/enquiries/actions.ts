"use server";

import { apiPost } from "@/lib/api/client";
import { detailFromApi, fieldErrorsFromApi } from "@/lib/api/errors";
import type { EnquiryType } from "@/lib/api/types";
import { readAccessToken } from "@/lib/auth/session";
import { buildEnquiryMessage, enquiryFollowUp, whatsappHref } from "@/lib/whatsapp";
import { validateBuild, validateEnquiry } from "@/lib/validation";

export type EnquiryState = {
  error: string;
  fieldErrors: Record<string, string>;
  ok: boolean;
  whatsappUrl: string;
};

const empty: EnquiryState = { error: "", fieldErrors: {}, ok: false, whatsappUrl: "" };

export async function createEnquiryAction(
  _prev: EnquiryState,
  formData: FormData,
): Promise<EnquiryState> {
  const token = await readAccessToken();
  if (!token) {
    return {
      ...empty,
      error: "Sign in with your customer account before sending an enquiry.",
    };
  }

  const enquiryType = String(formData.get("enquiry_type") || "") as EnquiryType;
  const product = String(formData.get("product") || "").trim();
  const productName = String(formData.get("product_name") || "").trim();
  const quantity = Number(formData.get("quantity") || 1);
  const vehicle = String(formData.get("vehicle") || "").trim();
  const location = String(formData.get("location") || "").trim();
  const message = String(formData.get("message") || "").trim();
  const whatsappNumber = String(formData.get("whatsapp_number") || "");

  const fieldErrors = validateEnquiry({
    enquiryType,
    message,
    quantity: Number.isFinite(quantity) ? quantity : 0,
  });
  if (Object.keys(fieldErrors).length) return { ...empty, fieldErrors };

  const payload: Record<string, unknown> = {
    enquiry_type: enquiryType,
    quantity,
    vehicle,
    location,
    message,
  };
  if (product) payload.product = product;

  const result = await apiPost("/enquiries/", payload, token);
  if (!result.ok) {
    return {
      ...empty,
      error: detailFromApi(result.data, "Unable to send the enquiry right now."),
      fieldErrors: fieldErrorsFromApi(result.data),
    };
  }

  const followUp = enquiryFollowUp({
    enquiryType,
    productName: productName || product,
    vehicle,
    location,
    message,
  });

  return {
    error: "",
    fieldErrors: {},
    ok: true,
    whatsappUrl: whatsappNumber ? whatsappHref(whatsappNumber, followUp) : "",
  };
}

export async function createBuildEnquiryAction(
  _prev: EnquiryState,
  formData: FormData,
): Promise<EnquiryState> {
  const token = await readAccessToken();
  const whatsappNumber = String(formData.get("whatsapp_number") || "");
  const goal = String(formData.get("goal") || "").trim();
  const make = String(formData.get("make") || "").trim();
  const model = String(formData.get("model") || "").trim();
  const year = String(formData.get("year") || "").trim();
  const budget = String(formData.get("budget") || "").trim();
  const radio = String(formData.get("radio") || "").trim();
  const speakers = String(formData.get("speakers") || "").trim();
  const amplifier = String(formData.get("amplifier") || "").trim();
  const subwoofer = String(formData.get("subwoofer") || "").trim();
  const location = String(formData.get("location") || "").trim();
  const notes = String(formData.get("message") || "").trim();

  const fieldErrors = validateBuild({ goal, make, location });
  if (Object.keys(fieldErrors).length) return { ...empty, fieldErrors };
  if (!token) {
    return {
      ...empty,
      error: "Sign in with your customer account to send this to the workshop.",
    };
  }

  const vehicle = [year, make, model].filter(Boolean).join(" ");
  const requirements = [
    goal,
    radio ? `Radio now: ${radio}` : "",
    speakers ? `Speakers now: ${speakers}` : "",
    amplifier ? `Amplifier now: ${amplifier}` : "",
    subwoofer ? `Subwoofer now: ${subwoofer}` : "",
    notes,
  ]
    .filter(Boolean)
    .join("\n");

  const message = [
    `Looking for: ${goal}`,
    budget ? `Budget: ${budget}` : "Budget: not specified",
    "Current system:",
    `Radio: ${radio || "not specified"}`,
    `Speakers: ${speakers || "not specified"}`,
    `Amplifier: ${amplifier || "not specified"}`,
    `Subwoofer: ${subwoofer || "not specified"}`,
    notes ? `Notes: ${notes}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const result = await apiPost(
    "/enquiries/",
    {
      enquiry_type: "CUSTOM_BUILD",
      quantity: 1,
      vehicle,
      location,
      message,
    },
    token,
  );
  if (!result.ok) {
    return {
      ...empty,
      error: detailFromApi(result.data, "Unable to send the build request right now."),
      fieldErrors: fieldErrorsFromApi(result.data),
    };
  }

  return {
    error: "",
    fieldErrors: {},
    ok: true,
    whatsappUrl: whatsappNumber
      ? whatsappHref(
          whatsappNumber,
          buildEnquiryMessage({ vehicle, budget, requirements, location }),
        )
      : "",
  };
}

export async function saveInstallationRequest(input:{garageVehicle?:number;vehicle:string;service:string;date:string;alternative:string;time:string;existingEquipment:string;newEquipment:string;notes:string;requestedProducts:{slug:string;quantity:number}[]}):Promise<{ok:boolean;error?:string}> {
  const token=await readAccessToken();
  if(!token)return {ok:false,error:"Sign in to save an installation request."};
  const validDate=(value:string)=>{
    if(!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;
    const parsed=new Date(value+"T00:00:00Z");
    return Number.isFinite(parsed.getTime())&&parsed.toISOString().slice(0,10)===value;
  };
  const today=new Intl.DateTimeFormat("sv-SE",{timeZone:"Africa/Nairobi",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
  if(!input.vehicle.trim()||!input.service.trim()||!validDate(input.date)||input.date<today||
    (input.alternative&&(!validDate(input.alternative)||input.alternative<today||input.alternative===input.date)))
    return {ok:false,error:"Check your vehicle, service and requested dates."};
  if(!Array.isArray(input.requestedProducts)||input.requestedProducts.length>30||
    input.requestedProducts.some(p=>!p||typeof p.slug!=="string"||!/^[a-zA-Z0-9_-]{1,220}$/.test(p.slug)||
      !Number.isInteger(p.quantity)||p.quantity<1||p.quantity>99))
    return {ok:false,error:"Check the selected equipment."};
  const message=[`Service: ${input.service.slice(0,150)}`,`Preferred date: ${input.date}`,
    `Alternative date: ${input.alternative||"Flexible"}`,`Preferred time: ${input.time||"Flexible"}`,
    `Existing equipment: ${input.existingEquipment.slice(0,1000)||"To discuss"}`,
    `Catalog equipment: ${input.requestedProducts.map(p=>p.quantity+" × "+p.slug).join(", ")||"None selected"}`,
    `New equipment: ${input.newEquipment.slice(0,1000)||"To discuss"}`,
    `Notes: ${input.notes.slice(0,1500)||"None"}`,"Workshop confirmation requested."].join("\n");
  const result=await apiPost("/enquiries/",{enquiry_type:"INSTALLATION",quantity:1,garage_vehicle:input.garageVehicle||null,vehicle:input.vehicle.slice(0,200),location:"",message,
    requested_service:input.service.slice(0,150),preferred_date:input.date,
    alternative_date:input.alternative||null,preferred_time:input.time||null,
    existing_equipment:input.existingEquipment.slice(0,1000),new_equipment:input.newEquipment.slice(0,1000),
    requested_products:input.requestedProducts},token);
  return result.ok?{ok:true}:{ok:false,error:"Unable to save the request. Please try again."};
}
