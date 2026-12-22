import { notFound } from "next/navigation";
import AdminDashboard from "@/src/components/admin/AdminDashboard";
import { getTenant } from "@/src/lib/products";

// Demo route only: resolving the URL slug does not authenticate or authorize administration.
export default async function TenantAdminPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tenant = getTenant(slug);
  if (!tenant) notFound();
  return <AdminDashboard fixedTenant={tenant} />;
}
