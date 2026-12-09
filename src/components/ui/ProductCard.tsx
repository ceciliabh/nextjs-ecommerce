"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Plus } from "lucide-react";
import type { Product } from "@/src/lib/products";
import type { ProductPromotionDisplay } from "@/src/lib/promotions";
import { useCart } from "@/src/context/CartContext";

interface Props {
  product: Product;
  promotion?: ProductPromotionDisplay | null;
}

const endDate = (value: string) => new Date(value).toLocaleDateString("es-MX", { day: "numeric", month: "short" });

export default function ProductCard({ product, promotion }: Props) {
  const { addToCart, setActiveBranch } = useCart();
  const [added, setAdded] = useState(false);
  const imageStyle = { backgroundImage: "url(\"" + product.image + "\")" };
  const promoPrice = promotion?.promotionalPrice;
  const displayedPrice = promoPrice ?? product.price;
  const discounted = promoPrice !== undefined && promoPrice < product.price;
  const cartProduct: Product = promotion?.appliesAtSingleUnit && discounted
    ? { ...product, price: displayedPrice, previousPrice: product.price, badge: promotion.badge }
    : product;
  const badge = promotion?.badge ?? product.badge;

  const add = () => {
    setActiveBranch(product.branchId);
    addToCart(cartProduct);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1300);
  };

  return (
    <article className="product-card">
      <div className="product-image" style={imageStyle} role="img" aria-label={product.name}>
        {badge && <span className="product-badge">{badge}</span>}
        <Link className="product-image-link" href={"/product/" + product.id} aria-label={"Ver " + product.name} />
      </div>
      <div className="product-info">
        <Link href={"/product/" + product.id} className="product-name">{product.name}</Link>
        <span className="product-unit">Precio por {product.unit}</span>
        <div className="product-buy-row"><div className="product-price-stack"><strong className="product-price">{"$" + displayedPrice.toFixed(2)}</strong>{discounted && <del>{"$" + product.price.toFixed(2)}</del>}{promotion?.discountPercent !== undefined && <small className="promo-discount-percent">-{promotion.discountPercent}%</small>}</div>
          <button className={"add-button" + (added ? " added" : "")} type="button" onClick={add} aria-label={"Agregar " + product.name + " al carrito"}>{added ? <Check size={18} /> : <Plus size={18} />}<span>{added ? "Listo" : "Agregar"}</span></button>
        </div>
        {promotion?.condition && <small className="product-promo-condition">{promotion.condition}</small>}
        {promotion && <small className="product-promo-validity">Vigente hasta {endDate(promotion.endsAt)}</small>}
      </div>
    </article>
  );
}
