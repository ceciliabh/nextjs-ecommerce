"use client";

import { Minus, Plus, Trash2 } from "lucide-react";
import type { Product } from "@/src/lib/products";
import { useCart } from "@/src/context/CartContext";

interface Props {
  product: Product;
  compact?: boolean;
}

export default function AddToCartButton({ product, compact = false }: Props) {
  const { carts, addToCart, decreaseQuantity, removeFromCart, setActiveBranch } = useCart();
  const quantity = carts[product.branchId]?.find((item) => item.id === product.id)?.quantity ?? 0;

  const add = () => {
    setActiveBranch(product.branchId);
    addToCart(product);
  };

  if (quantity === 0) {
    return (
      <button
        onClick={add}
        className={compact ? "add-button" : "button button-primary add-detail-button"}
        type="button"
        aria-label={"Agregar " + product.name + " al carrito"}
      >
        <Plus size={18} />
        <span>{compact ? "Agregar" : "Agregar al carrito"}</span>
      </button>
    );
  }

  return (
    <div
      className={"product-quantity-control" + (compact ? "" : " product-quantity-control-detail")}
      role="group"
      aria-label={"Cantidad de " + product.name + " en el carrito"}
    >
      <button type="button" onClick={() => decreaseQuantity(product.id, product.branchId)} aria-label={"Quitar una unidad de " + product.name}>
        <Minus size={compact ? 15 : 18} />
      </button>
      <output aria-live="polite" aria-label={quantity + " en el carrito"}>{quantity}</output>
      <button type="button" onClick={add} aria-label={"Agregar una unidad de " + product.name}>
        <Plus size={compact ? 15 : 18} />
      </button>
      <button className="product-quantity-remove" type="button" onClick={() => removeFromCart(product.id, product.branchId)} aria-label={"Eliminar " + product.name + " del carrito"} title="Eliminar del carrito">
        <Trash2 size={compact ? 14 : 17} />
      </button>
    </div>
  );
}
