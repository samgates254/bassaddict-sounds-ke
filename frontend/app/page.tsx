import { BusinessSchema } from "@/components/business-schema";
import { PremiumHome } from "@/components/storefront/premium-home";
import { getInstallations } from "@/lib/api/workshop";
import { getBusiness } from "@/lib/api/business";
import { getCategories, getProducts } from "@/lib/api/products";
import { getServices } from "@/lib/api/services";

export default async function HomePage() {
  const [productsResult, servicesResult, categoriesResult, businessResult, installations] = await Promise.all([
    getProducts(),
    getServices(),
    getCategories(),
    getBusiness(),
    getInstallations(),
  ]);

  const business = businessResult.business;
  const categories = categoriesResult.ok ? categoriesResult.data : [];
  const products = productsResult.ok ? productsResult.data : [];
  const services = servicesResult.ok ? servicesResult.data : [];

  return (
    <>
    <BusinessSchema business={business}/>
    <PremiumHome
      installations={installations.ok?installations.data:[]}
      catalogFallback={productsResult.ok && productsResult.isFallback === true}
      business={business}
      categories={categories}
      products={products}
      services={services}
    />
    </>
  );
}
