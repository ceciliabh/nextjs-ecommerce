import { notFound } from "next/navigation";
import CheckoutFlow from "@/src/components/CheckoutFlow";
import { getBranch } from "@/src/lib/products";

export default async function BranchCheckoutPage({ params }: { params: Promise<{ branch: string }> }) {
  const { branch: branchId } = await params;
  const branch = getBranch(branchId);
  if (!branch) notFound();
  return <CheckoutFlow branch={branch} />;
}
