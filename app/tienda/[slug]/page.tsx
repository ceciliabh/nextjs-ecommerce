import { notFound } from "next/navigation";
import Storefront from "@/src/components/Storefront";
import { resolvePublicStorefront } from "@/src/features/storefront/context";

export default async function TenantStorePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const context = resolvePublicStorefront(slug);
  if (!context) notFound();
  return <Storefront tenant={context.tenant} />;
}
