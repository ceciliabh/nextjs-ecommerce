import { notFound } from "next/navigation";
import CartView from "@/src/components/CartView";
import { getBranch } from "@/src/lib/products";

export default async function BranchCartPage({ params }: { params: Promise<{ branch: string }> }) {
  const { branch: branchId } = await params;
  const branch = getBranch(branchId);
  if (!branch) notFound();
  return <CartView fixedBranch={branch} />;
}
