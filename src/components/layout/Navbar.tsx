"use client";

import Link from "next/link";
import { ShoppingCart } from "lucide-react";

export default function Navbar() {
  return (
    <nav className="w-full px-6 py-4 flex items-center justify-between bg-white shadow-sm sticky top-0 z-50">
      <Link href="/" className="text-xl font-bold text-cyan-500">
        PetLovers
      </Link>

      <div className="flex items-center gap-4">
        <Link href="/shop" className="text-sm font-medium hover:text-cyan-500 transition">
          Shop
        </Link>

        <Link href="/cart" className="relative">
          <ShoppingCart className="w-5 h-5" />
        </Link>
      </div>
    </nav>
  );
}