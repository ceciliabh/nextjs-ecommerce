"use client";

import { useCart } from "@/src/context/CartContext";

interface Props {
  product: any;
}

export default function AddToCartButton({ product }: Props) {
  const { addToCart } = useCart();

  return (
    <button
      onClick={() => addToCart(product)}
      className="mt-8 bg-cyan-500 hover:bg-cyan-600 transition text-white px-6 py-3 rounded-xl font-medium shadow-md"
    >
      Add to Cart
    </button>
  );
}