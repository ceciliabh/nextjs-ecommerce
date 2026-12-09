import Link from "next/link";
import { notFound } from "next/navigation";
import ProductDetailView from "@/src/components/ProductDetailView";
import { getBranch, getProduct } from "@/src/lib/products";

export default async function ProductDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = getProduct(id);
  if (!product) return <main className="not-found page-wrap"><h1>Este producto ya no está en el mercado</h1><Link href="/">Volver a elegir sucursal</Link></main>;
  const branch = getBranch(product.branchId);
  if (!branch) notFound();
  return <ProductDetailView product={product} branch={branch} />;
}