import { demoTenantSettings } from "@/src/features/tenants/demo";
import { resolveDemoTenant } from "@/src/features/tenants/resolve";
import type { Tenant, TenantSettings } from "@/src/features/tenants/types";

export interface PublicStorefrontContext {
  tenant: Tenant;
  settings: TenantSettings;
}

/** Public slug resolution is separate from authentication and authorization. */
export function resolvePublicStorefront(slug: string): PublicStorefrontContext | undefined {
  const tenant = resolveDemoTenant(slug);
  if (!tenant || tenant.status !== "active") return undefined;
  const settings = demoTenantSettings[tenant.id];
  if (!settings.storefront.enabled) return undefined;
  return { tenant, settings };
}
