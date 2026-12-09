import Link from "next/link";
import { ArrowLeft, Leaf, MapPin } from "lucide-react";
import Navbar from "@/src/components/Navbar";
import AddToCartButton from "@/src/components/AddToCartButton";
import { getBranch, getProduct } from "@/src/lib/products";

export default async function ProductDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = getProduct(id);
  if (!product) return <main className="not-found page-wrap"><Leaf size={28} /><h1>Este producto ya no está en el mercado</h1><Link href="/">Volver a elegir sucursal</Link></main>;
  const branch = getBranch(product.branchId)!;
  return <div className="storefront"><Navbar branch={branch} /><main className="product-detail page-wrap"><Link href={`/tienda/${branch.id}`} className="back-link"><ArrowLeft size={17} /> Volver a {branch.shortName}</Link><div className="detail-grid"><div className="detail-photo" style={{ backgroundImage: `url("${product.image}")` }} role="img" aria-label={product.name}>{product.badge && <span className="product-badge">{product.badge}</span>}</div><div className="detail-copy"><span className="eyebrow"><MapPin size={15} /> {branch.shortName}</span><h1>{product.name}</h1><p className="detail-unit">Precio por {product.unit}</p><div className="detail-price">${product.price.toFixed(2)}{product.previousPrice && <del>${product.previousPrice.toFixed(2)}</del>}</div><p className="detail-description">{product.description}</p><AddToCartButton product={product} /><p className="detail-note"><Leaf size={16} /> Seleccionado fresco en {branch.shortName}</p></div></div></main></div>;
}
