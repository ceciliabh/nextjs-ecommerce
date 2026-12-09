import { notFound } from "next/navigation";
import Storefront from "@/src/components/Storefront";
import { getBranch } from "@/src/lib/products";

export default async function BranchStorePage({ params }: { params: Promise<{ branch: string }> }) {
  const { branch: branchId } = await params;
  const branch = getBranch(branchId);
  if (!branch) notFound();
  return <Storefront branch={branch} />;
}
