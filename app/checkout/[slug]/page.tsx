import { notFound } from "next/navigation";
import CheckoutFlow from "@/src/components/CheckoutFlow";
import { getTenant } from "@/src/lib/products";

export default async function TenantCheckoutPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tenant = getTenant(slug);
  if (!tenant) notFound();
  return <CheckoutFlow tenant={tenant} />;
}
