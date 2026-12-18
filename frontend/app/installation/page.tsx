import { vehicleFromParams, type VehicleParams } from "@/lib/vehicle-context";
import { InstallationRequest } from "@/components/installation-request";
import { getGarage } from "@/lib/api/garage";
import { getMe } from "@/lib/api/auth";
import { getServices } from "@/lib/api/services";
import { getBusiness } from "@/lib/api/business";
import { getProducts } from "@/lib/api/products";

export const metadata = { title: "Installation request" };

export default async function InstallationPage({ searchParams }: { searchParams: Promise<VehicleParams> }) {
  const [services, { business }, me, garage, products, params] = await Promise.all([
    getServices(), getBusiness(), getMe(), getGarage(), getProducts(), searchParams,
  ]);
  return <InstallationRequest vehicles={garage.ok ? garage.data : []}
    services={services.ok ? services.data : []} number={business.whatsapp_number} signedIn={me.ok}
    products={products.ok && !products.isFallback ? products.data : []}
    initialVehicle={vehicleFromParams(params)} assessment={params.assessment === "1"} fromSystem={params.from === "system"}/>;
}
