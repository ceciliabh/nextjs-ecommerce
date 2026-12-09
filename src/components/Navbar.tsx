"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Leaf, MapPin, Search, ShoppingCart, UserRound } from "lucide-react";
import type { Branch } from "@/src/lib/products";
import { useCart } from "@/src/context/CartContext";

interface Props {
  branch?: Branch;
  query?: string;
  onSearch?: (value: string) => void;
}

export default function Navbar({ branch, query = "", onSearch }: Props) {
  const { cart, setActiveBranch } = useCart();
  useEffect(() => { if (branch) setActiveBranch(branch.id); }, [branch?.id, setActiveBranch]);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <header className="store-header">
      <div className="store-header-main page-wrap">
        <Link href="/" className="brand-lockup" aria-label="La Huerta, inicio">
          <span className="brand-mark"><Leaf size={22} strokeWidth={2.2} /></span>
          <span className="brand-copy"><strong>la huerta</strong><small>FRESCO, RICO Y DE AQUÍ</small></span>
        </Link>
        {onSearch && <label className="store-search"><Search size={18} /><input value={query} onChange={(event) => onSearch(event.target.value)} placeholder="¿Qué se te antoja hoy?" aria-label="Buscar productos" /><span className="search-hint">Buscar</span></label>}
        <div className="header-actions">
          {branch && <div className="branch-current"><MapPin size={16} /><span><small>Comprando en</small><strong>{branch.shortName}</strong></span></div>}
          <button className="account-button" type="button" aria-label="Mi cuenta"><UserRound size={20} /><span>Mi cuenta</span></button>
          <Link href={branch ? `/cart/${branch.id}` : "/cart"} className="cart-button" aria-label={`Carrito, ${cartCount} productos`}><ShoppingCart size={20} /><span>Carrito</span>{cartCount > 0 && <b>{cartCount}</b>}</Link>
        </div>
      </div>
      {onSearch && <div className="mobile-search page-wrap"><Search size={18} /><input value={query} onChange={(event) => onSearch(event.target.value)} placeholder="Buscar frutas, verduras..." aria-label="Buscar productos" /></div>}
    </header>
  );
}
