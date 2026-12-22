"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Leaf, MapPin, Search, ShoppingCart, UserRound } from "lucide-react";
import type { Tenant } from "@/src/lib/products";
import { useCart } from "@/src/context/CartContext";

interface Props {
  tenant?: Tenant;
  query?: string;
  onSearch?: (value: string) => void;
}

export default function Navbar({ tenant, query = "", onSearch }: Props) {
  const { cart, setActiveTenant } = useCart();
  useEffect(() => { if (tenant) setActiveTenant(tenant.id); }, [tenant?.id, setActiveTenant]);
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
          {tenant && <div className="branch-current"><MapPin size={16} /><span><small>Comprando en</small><strong>{tenant.shortName}</strong></span></div>}
          <Link className="account-button" href="/cuenta" aria-label="Mi cuenta"><UserRound size={20} /><span>Mi cuenta</span></Link>
          <Link href={tenant ? `/cart/${tenant.slug}` : "/cart"} className="cart-button" aria-label={`Carrito, ${cartCount} productos`}><ShoppingCart size={20} /><span>Carrito</span>{cartCount > 0 && <b>{cartCount}</b>}</Link>
        </div>
      </div>
      {onSearch && <div className="mobile-search page-wrap"><Search size={18} /><input value={query} onChange={(event) => onSearch(event.target.value)} placeholder="Buscar frutas, verduras..." aria-label="Buscar productos" /></div>}
    </header>
  );
}
