import { notFound } from "next/navigation";
import AdminCustomersPage from "@/src/components/admin/AdminCustomersPage";
import { getTenant } from "@/src/lib/products";

// Demo route only: backend membership and permission checks are not present in this phase.
export default async function TenantCustomersRoute({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tenant = getTenant(slug);
  if (!tenant) notFound();
  return <AdminCustomersPage fixedTenant={tenant} />;
}
