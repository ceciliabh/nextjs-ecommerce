"use client";

import Link from "next/link";
import { ArrowLeft, Leaf, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import Navbar from "@/src/components/Navbar";
import { useCart } from "@/src/context/CartContext";
import type { Branch, BranchId } from "@/src/lib/products";
import { getBranch } from "@/src/lib/products";
import { calculateCartTotals } from "@/src/lib/checkout";

export default function CartView({ fixedBranch }: { fixedBranch?: Branch } = {}) {
  const { carts, cart: activeCart, activeBranch, hydrated, removeFromCart, decreaseQuantity, addToCart } = useCart();
  const branchId: BranchId | null = fixedBranch?.id ?? activeBranch;
  const branch = fixedBranch ?? (branchId ? getBranch(branchId) : undefined);
  const cart = fixedBranch ? carts[fixedBranch.id] : activeCart;
  const totals = calculateCartTotals(cart);
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  if (!hydrated) return <div className="storefront"><Navbar branch={branch} /><main className="page-wrap cart-main"><div className="checkout-loading">Preparando tu carrito...</div></main></div>;

  return (
    <div className="storefront cart-page">
      <Navbar branch={branch} />
      <main className="page-wrap cart-main">
        <Link href={branch ? `/tienda/${branch.id}` : "/"} className="back-link"><ArrowLeft size={17} /> {branch ? `Volver a ${branch.shortName}` : "Ir al inicio"}</Link>
        <div className="cart-title-row"><div><span className="eyebrow">Tu selección</span><h1>Tu carrito</h1><p className="cart-branch-name"><Leaf size={15} /> {branch?.name ?? "Elige una sucursal para comenzar"}</p></div><span className="cart-count-label">{itemCount} {itemCount === 1 ? "producto" : "productos"}</span></div>
        {!branch || cart.length === 0 ? (
          <section className="cart-empty"><span className="cart-empty-icon"><ShoppingBag size={28} /></span><h2>Tu canasta está esperando algo rico</h2><p>El carrito de {branch?.shortName ?? "la tienda"} está vacío. Explora sus productos.</p><Link className="button button-primary" href={branch ? `/tienda/${branch.id}` : "/"}>{branch ? "Explorar sucursal" : "Ir a Inicio"}</Link></section>
        ) : (
          <div className="cart-layout">
            <div className="cart-items">
              {cart.map((item) => <article className="cart-item" key={item.id}>
                <div className="cart-item-photo" style={{ backgroundImage: `url("${item.image}")` }} role="img" aria-label={item.name} />
                <div className="cart-item-info"><h2>{item.name}</h2><span>Por {item.unit}</span><strong>${item.price.toFixed(2)} <small>c/u</small></strong>{item.previousPrice && <del>${item.previousPrice.toFixed(2)} c/u</del>}</div>
                <div className="quantity-control"><button type="button" aria-label={`Quitar una unidad de ${item.name}`} onClick={() => decreaseQuantity(item.id, branch.id)}><Minus size={15} /></button><span>{item.quantity}</span><button type="button" aria-label={`Agregar una unidad de ${item.name}`} onClick={() => addToCart(item)}><Plus size={15} /></button></div>
                <button className="remove-item" type="button" aria-label={`Quitar ${item.name} del carrito`} onClick={() => removeFromCart(item.id, branch.id)}><Trash2 size={17} /></button>
              </article>)}
            </div>
            <aside className="cart-summary"><span className="eyebrow">{branch.shortName}</span><h2>Resumen de compra</h2><div className="summary-line"><span>Subtotal</span><span>${totals.subtotal.toFixed(2)}</span></div><div className="summary-line"><span>Descuentos</span><span className="summary-discount">−${totals.discounts.toFixed(2)}</span></div><div className="summary-line"><span>Envío</span><span className="summary-pickup">Se calcula en checkout</span></div><div className="summary-total"><span>Total estimado</span><strong>${totals.productsTotal.toFixed(2)}</strong></div><Link className="button button-primary cart-continue" href={`/checkout/${branch.id}`}>Continuar con la compra <ArrowLeft className="continue-arrow" size={16} /></Link><p>El costo de entrega se agregará antes de confirmar tu pedido.</p></aside>
          </div>
        )}
      </main>
      <footer className="cart-footer"><div className="page-wrap"><Leaf size={17} /> Fresco, rico y de aquí.</div></footer>
    </div>
  );
}


