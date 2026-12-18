import type { ProductListItem } from "./api/types.ts";

/** Legacy catalog values remain in the API. Only confirmed values drive storefront claims. */
export function storefrontProduct<T extends ProductListItem>(product: T): T {
  return {
    ...product,
    specifications: product.specifications_verified === true ? product.specifications : {},
    stock_status: product.availability_verified === true ? product.stock_status : "CHECK",
    public_price: product.public_price_verified === true ? product.public_price : null,
    price_type: product.public_price_verified === true ? product.price_type : "ON_REQUEST",
  };
}
