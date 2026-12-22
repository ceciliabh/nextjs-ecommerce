export type TenantId = "sucursal-a" | "sucursal-b";

export type TenantStatus = "pending_approval" | "active" | "suspended" | "closed";
export type TenantOnboardingStatus = "not_started" | "in_progress" | "submitted" | "approved" | "rejected";
export type TenantApplicationStatus = "draft" | "submitted" | "approved" | "rejected";
export type UserRole = "super_admin" | "tenant_owner" | "tenant_admin" | "tenant_staff" | "customer";

export type TenantPermission =
  | "settings:read" | "settings:write" | "catalog:read" | "catalog:write"
  | "inventory:read" | "inventory:write" | "orders:read" | "orders:write"
  | "customers:read" | "promotions:write";

export interface StoreCategory {
  id: string;
  name: string;
  image: string;
  description: string;
}

/** Tenant demo. Legacy IDs are retained so existing fixture associations remain stable. */
export interface Tenant {
  id: TenantId;
  slug: string;
  legacyReferenceId: string;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  image: string;
  address: string;
  phone: string;
  hours: string;
  categories: StoreCategory[];
  status: TenantStatus;
  onboardingStatus: TenantOnboardingStatus;
  createdAt: string;
}

export interface TenantApplication {
  id: string;
  applicantUserId: string;
  businessName: string;
  requestedSlug: string;
  contactEmail: string;
  status: TenantApplicationStatus;
  submittedAt?: string;
  reviewedAt?: string;
  reviewedByUserId?: string;
  reviewNote?: string;
  createdTenantId?: TenantId;
}

export interface User {
  id: string;
  email: string;
  displayName: string;
  status: "active" | "disabled";
  platformRoles: Extract<UserRole, "super_admin">[];
  createdAt: string;
}

export interface TenantMembership {
  id: string;
  tenantId: TenantId;
  userId: string;
  role: Exclude<UserRole, "super_admin">;
  permissions: TenantPermission[];
  status: "pending" | "active" | "revoked";
  createdAt: string;
}

export interface TenantSettings {
  tenantId: TenantId;
  locale: string;
  currency: string;
  timeZone: string;
  storefront: { enabled: boolean; displayName: string; description: string };
  paymentMethods: Array<{
    id: string;
    type: "cash" | "bank_transfer" | "online";
    enabled: boolean;
    displayName: string;
    publicInstructions?: string;
    publicDetails?: Record<string, string>;
  }>;
  deliveryMethods: Array<{
    id: string;
    type: "delivery" | "pickup";
    enabled: boolean;
    feeMinor?: number;
    estimateLabel?: string;
  }>;
}

export interface TenantDomain {
  id: string;
  tenantId: TenantId;
  hostname: string;
  isPrimary: boolean;
  status: "pending_verification" | "verified" | "disabled";
  verifiedAt?: string;
  createdAt: string;
}

export interface TenantSubscription {
  id: string;
  tenantId: TenantId;
  planId: string;
  status: "trialing" | "active" | "past_due" | "cancelled";
  startedAt: string;
  currentPeriodEnd?: string;
  cancelAtPeriodEnd: boolean;
}
