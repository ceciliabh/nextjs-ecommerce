"use client";

import { Plus, Trash2 } from "lucide-react";
import type { Product } from "@/src/lib/products";
import { useCart } from "@/src/context/CartContext";
import QuantityControl from "@/src/components/ui/QuantityControl";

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
      <button onClick={add} className={compact ? "add-button" : "button button-primary add-detail-button"} type="button" aria-label={"Agregar " + product.name + " al carrito"}>
        <Plus size={18} />
        <span>{compact ? "Agregar" : "Agregar al carrito"}</span>
      </button>
    );
  }

  return (
    <div role="group" className={compact ? "product-card-quantity" : "product-detail-quantity"} aria-label={"Producto " + product.name + ", en el carrito"}>
      <QuantityControl
        quantity={quantity}
        decreaseLabel={"Quitar una unidad de " + product.name}
        increaseLabel={"Agregar una unidad de " + product.name}
        onDecrease={() => decreaseQuantity(product.id, product.branchId)}
        onIncrease={add}
      />
      <button className="remove-item" type="button" onClick={() => removeFromCart(product.id, product.branchId)} aria-label={"Eliminar " + product.name + " del carrito"} title="Eliminar del carrito">
        <Trash2 size={17} />
      </button>
    </div>
  );
}
