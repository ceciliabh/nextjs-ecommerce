import type { TenantId } from "@/src/features/tenants/types";

/** Shared base record used by both storefront and tenant administration mocks. */
export interface CatalogProduct {
  id: string;
  tenantId: TenantId;
  name: string;
  price: number;
  unit: string;
  description: string;
  image: string;
  category: string;
  badge?: string;
  previousPrice?: number;
}

export interface PublicCatalog {
  tenantId: TenantId;
  products: CatalogProduct[];
}
