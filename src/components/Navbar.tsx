"use client";

import Link from "next/link";
import { useCart } from "@/src/context/CartContext";

export default function Navbar() {
  const { cart } = useCart();

  return (
    <nav className="flex justify-between items-center px-8 py-4 shadow-sm">
      <Link href="/" className="text-xl font-bold">
        PetLovers Shop
      </Link>

      <Link href="/cart" className="relative">
        🛒
        {cart.length > 0 && (
          <span className="absolute -top-2 -right-3 bg-cyan-500 text-white text-xs px-2 py-0.5 rounded-full">
            {cart.length}
          </span>
        )}
      </Link>
    </nav>
  );
}