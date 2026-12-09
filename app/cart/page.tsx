"use client";

import Link from "next/link";
import { ArrowLeft, Leaf, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import Navbar from "@/src/components/Navbar";
import { useCart } from "@/src/context/CartContext";
import { getBranch } from "@/src/lib/products";

export default function CartPage() {
  const { cart, activeBranch, removeFromCart, decreaseQuantity, addToCart } = useCart();
  const branch = activeBranch ? getBranch(activeBranch) : undefined;
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  return <div className="storefront cart-page"><Navbar branch={branch} /><main className="page-wrap cart-main"><Link href={branch ? `/tienda/${branch.id}` : "/"} className="back-link"><ArrowLeft size={17} /> {branch ? `Volver a ${branch.shortName}` : "Elegir sucursal"}</Link><div className="cart-title-row"><div><span className="eyebrow">Tu selección</span><h1>Tu carrito</h1></div><span className="cart-count-label">{cart.reduce((sum, item) => sum + item.quantity, 0)} productos</span></div>
    {cart.length === 0 ? <section className="cart-empty"><span className="cart-empty-icon"><ShoppingBag size={28} /></span><h2>Tu canasta está esperando algo rico</h2><p>Explora los productos frescos de {branch?.shortName ?? "tu sucursal"}.</p><Link className="button button-primary" href={branch ? `/tienda/${branch.id}` : "/"}>Explorar la tienda</Link></section> : <div className="cart-layout"><div className="cart-items">{cart.map((item) => <article className="cart-item" key={item.id}><div className="cart-item-photo" style={{ backgroundImage: `url("${item.image}")` }} role="img" aria-label={item.name} /><div className="cart-item-info"><h2>{item.name}</h2><span>{item.unit}</span><strong>${item.price.toFixed(2)}</strong></div><div className="quantity-control"><button type="button" aria-label={`Quitar una unidad de ${item.name}`} onClick={() => decreaseQuantity(item.id)}><Minus size={15} /></button><span>{item.quantity}</span><button type="button" aria-label={`Agregar una unidad de ${item.name}`} onClick={() => addToCart(item)}><Plus size={15} /></button></div><button className="remove-item" type="button" aria-label={`Quitar ${item.name} del carrito`} onClick={() => removeFromCart(item.id)}><Trash2 size={17} /></button></article>)}</div><aside className="cart-summary"><span className="eyebrow">Resumen</span><h2>Tu compra</h2><div className="summary-line"><span>Productos</span><span>${total.toFixed(2)}</span></div><div className="summary-line"><span>Entrega</span><span className="summary-pickup">Se define después</span></div><div className="summary-total"><span>Total</span><strong>${total.toFixed(2)}</strong></div><button className="button button-primary checkout-placeholder" type="button">Continuar después</button><p>Esta vista es una muestra de la tienda. La compra se habilitará próximamente.</p></aside></div>}
    </main><footer className="cart-footer"><div className="page-wrap"><Leaf size={17} /> Fresco, rico y de aquí.</div></footer></div>;
}
