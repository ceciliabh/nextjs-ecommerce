"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Plus } from "lucide-react";
import type { Product } from "@/src/lib/products";
import { useCart } from "@/src/context/CartContext";

interface Props { product: Product }

export default function ProductCard({ product }: Props) {
  const { addToCart, setActiveBranch } = useCart();
  const [added, setAdded] = useState(false);
  const imageStyle = { backgroundImage: `url("${product.image}")` };

  const add = () => {
    setActiveBranch(product.branchId);
    addToCart(product);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1300);
  };

  return (
    <article className="product-card">
      <div className="product-image" style={imageStyle} role="img" aria-label={product.name}>
        {product.badge && <span className="product-badge">{product.badge}</span>}
        <Link className="product-image-link" href={`/product/${product.id}`} aria-label={`Ver ${product.name}`} />
      </div>
      <div className="product-info">
        <Link href={`/product/${product.id}`} className="product-name">{product.name}</Link>
        <span className="product-unit">Precio por {product.unit}</span>
        <div className="product-buy-row"><div><strong className="product-price">${product.price.toFixed(2)}</strong>{product.previousPrice && <del>${product.previousPrice.toFixed(2)}</del>}</div>
          <button className={`add-button${added ? " added" : ""}`} type="button" onClick={add} aria-label={`Agregar ${product.name} al carrito`}>{added ? <Check size={18} /> : <Plus size={18} />}<span>{added ? "Listo" : "Agregar"}</span></button>
        </div>
      </div>
    </article>
  );
}
