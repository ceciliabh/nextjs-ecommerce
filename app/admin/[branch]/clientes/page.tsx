import { notFound } from "next/navigation";
import AdminCustomersPage from "@/src/components/admin/AdminCustomersPage";
import { getBranch } from "@/src/lib/products";
export default async function BranchCustomersRoute({ params }: { params: Promise<{ branch: string }> }) { const { branch: id } = await params; const branch = getBranch(id); if (!branch) notFound(); return <AdminCustomersPage fixedBranch={branch} />; }
