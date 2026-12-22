import type { TenantId, TenantPermission } from "@/src/features/tenants/types";

/** Client display scope only; backend membership and permissions must be checked on every request. */
export interface TenantAdminScope {
  tenantId: TenantId;
  permissions: TenantPermission[];
}
