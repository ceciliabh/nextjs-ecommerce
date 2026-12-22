import { notFound } from "next/navigation";
import ProductDetailView from "@/src/components/ProductDetailView";
import { resolvePublicStorefront } from "@/src/features/storefront/context";
import { getTenantProduct } from "@/src/lib/products";

export default async function TenantProductDetail({ params }: { params: Promise<{ slug: string; id: string }> }) {
  const { slug, id } = await params;
  const context = resolvePublicStorefront(slug);
  if (!context) notFound();
  const product = getTenantProduct(slug, id);
  if (!product) notFound();
  return <ProductDetailView product={product} tenant={context.tenant} />;
}
