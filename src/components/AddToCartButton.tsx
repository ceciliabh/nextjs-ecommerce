"use client";

import { Check, Plus } from "lucide-react";
import { useState } from "react";
import type { Product } from "@/src/lib/products";
import { useCart } from "@/src/context/CartContext";

export default function AddToCartButton({ product }: { product: Product }) {
  const { addToCart, setActiveBranch } = useCart();
  const [added, setAdded] = useState(false);
  return <button onClick={() => { setActiveBranch(product.branchId); addToCart(product); setAdded(true); }} className="button button-primary add-detail-button" type="button">{added ? <Check size={18} /> : <Plus size={18} />}{added ? "Agregado al carrito" : "Agregar al carrito"}</button>;
}
