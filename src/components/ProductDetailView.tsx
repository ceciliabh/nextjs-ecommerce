"use client";

import { useMemo } from "react";
import Link from "next/link";
import { ArrowLeft, Leaf, MapPin } from "lucide-react";
import type { Branch, Product } from "@/src/lib/products";
import { getProductPromotionDisplay } from "@/src/lib/promotions";
import { useBranchPromotions } from "@/src/hooks/useBranchPromotions";
import Navbar from "@/src/components/Navbar";
import AddToCartButton from "@/src/components/AddToCartButton";

export default function ProductDetailView({ product, branch }: { product: Product; branch: Branch }) {
  const promotions = useBranchPromotions(branch.id);
  const offer = useMemo(() => getProductPromotionDisplay(product, promotions), [product, promotions]);
  const displayPrice = offer?.promotionalPrice ?? product.price;
  const discounted = offer?.promotionalPrice !== undefined && offer.promotionalPrice < product.price;
  const cartProduct: Product = offer?.appliesAtSingleUnit && discounted
    ? { ...product, price: displayPrice, previousPrice: product.price, badge: offer.badge }
    : product;
  const badge = offer?.badge ?? product.badge;
  const endDate = offer ? new Date(offer.endsAt).toLocaleDateString("es-MX", { day: "numeric", month: "long" }) : "";

  return <div className="storefront"><Navbar branch={branch} /><main className="product-detail page-wrap"><Link href={"/tienda/" + branch.id} className="back-link"><ArrowLeft size={17} /> Volver a {branch.shortName}</Link><div className="detail-grid"><div className="detail-photo" style={{ backgroundImage: "url(\"" + product.image + "\")" }} role="img" aria-label={product.name}>{badge && <span className="product-badge">{badge}</span>}</div><div className="detail-copy"><span className="eyebrow"><MapPin size={15} /> {branch.shortName}</span><h1>{product.name}</h1><p className="detail-unit">Precio por {product.unit}</p><div className="detail-price">{"$" + displayPrice.toFixed(2)}{discounted && <><del>{"$" + product.price.toFixed(2)}</del>{offer?.discountPercent !== undefined && <span className="promo-discount-percent">-{offer.discountPercent}%</span>}</>}</div>{offer?.condition && <p className="product-promo-condition detail-promo-condition">{offer.condition}</p>}{offer && <p className="product-promo-validity">Vigente hasta {endDate}</p>}<p className="detail-description">{product.description}</p><AddToCartButton product={cartProduct} /><p className="detail-note"><Leaf size={16} /> Seleccionado fresco en {branch.shortName}</p></div></div></main></div>;
}
