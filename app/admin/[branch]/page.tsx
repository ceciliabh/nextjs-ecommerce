import { notFound } from "next/navigation";
import AdminDashboard from "@/src/components/admin/AdminDashboard";
import { getBranch } from "@/src/lib/products";

export default async function BranchAdminPage({ params }: { params: Promise<{ branch: string }> }) {
  const { branch: branchId } = await params;
  const branch = getBranch(branchId);
  if (!branch) notFound();
  return <AdminDashboard fixedBranch={branch} />;
}
