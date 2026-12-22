"use client";

import Link from "next/link";
import { getTenant, type Product } from "@/src/lib/products";
import { tenantProductPath } from "@/src/features/tenants/resolve";
import type { ProductPromotionDisplay } from "@/src/lib/promotions";
import AddToCartButton from "@/src/components/AddToCartButton";

interface Props {
  product: Product;
  promotion?: ProductPromotionDisplay | null;
}

const endDate = (value: string) => new Date(value).toLocaleDateString("es-MX", { day: "numeric", month: "short" });

export default function ProductCard({ product, promotion }: Props) {
  const imageStyle = { backgroundImage: "url(\"" + product.image + "\")" };
  const tenant = getTenant(product.tenantId);
  const detailHref = tenant ? tenantProductPath(tenant, product.id) : "/";
  const promoPrice = promotion?.promotionalPrice;
  const displayedPrice = promoPrice ?? product.price;
  const discounted = promoPrice !== undefined && promoPrice < product.price;
  const badge = promotion?.badge ?? product.badge;

  return (
    <article className="product-card">
      <div className="product-image" style={imageStyle} role="img" aria-label={product.name}>
        {badge && <span className="product-badge">{badge}</span>}
        <Link className="product-image-link" href={detailHref} aria-label={"Ver " + product.name} />
      </div>
      <div className="product-info">
        <Link href={detailHref} className="product-name">{product.name}</Link>
        <span className="product-unit">Precio por {product.unit}</span>
        <div className="product-buy-row"><div className="product-price-stack"><strong className="product-price">{"$" + displayedPrice.toFixed(2)}</strong>{discounted && <del>{"$" + product.price.toFixed(2)}</del>}{promotion?.discountPercent !== undefined && <small className="promo-discount-percent">-{promotion.discountPercent}%</small>}</div>
          <AddToCartButton product={product} compact />
        </div>
        {promotion?.condition && <small className="product-promo-condition">{promotion.condition}</small>}
        {promotion && <small className="product-promo-validity">Vigente hasta {endDate(promotion.endsAt)}</small>}
      </div>
    </article>
  );
}
