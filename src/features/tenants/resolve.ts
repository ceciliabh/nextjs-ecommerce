import { demoTenants } from "./demo";
import type { Tenant, TenantId } from "./types";

/** Resolves public demo identity only. Slugs do not authenticate or authorize users. */
export function resolveDemoTenant(slugOrLegacyId: string): Tenant | undefined {
  return demoTenants.find((tenant) => tenant.slug === slugOrLegacyId || tenant.id === slugOrLegacyId || tenant.legacyReferenceId === slugOrLegacyId);
}

export function isTenantId(value: string): value is TenantId {
  return demoTenants.some((tenant) => tenant.id === value);
}

export function tenantStorePath(tenant: Pick<Tenant, "slug">) { return `/tienda/${tenant.slug}`; }
export function tenantCartPath(tenant: Pick<Tenant, "slug">) { return `/cart/${tenant.slug}`; }
export function tenantCheckoutPath(tenant: Pick<Tenant, "slug">) { return `/checkout/${tenant.slug}`; }
export function tenantProductPath(tenant: Pick<Tenant, "slug">, productId: string) { return `/tienda/${tenant.slug}/producto/${productId}`; }
