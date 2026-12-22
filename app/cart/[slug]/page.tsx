import { notFound } from "next/navigation";
import CartView from "@/src/components/CartView";
import { getTenant } from "@/src/lib/products";

export default async function TenantCartPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tenant = getTenant(slug);
  if (!tenant) notFound();
  return <CartView fixedTenant={tenant} />;
}
