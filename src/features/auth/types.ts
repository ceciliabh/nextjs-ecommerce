import type { User, UserRole } from "@/src/features/tenants/types";

/** Future session shape. It does not implement authentication. */
export interface AuthPrincipal {
  user: User;
  platformRoles: Extract<UserRole, "super_admin">[];
}
