"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Banknote, Check, CheckCircle2, Clock3, CreditCard, FileText, Home, Leaf, MapPin, ShieldCheck, Truck } from "lucide-react";
import Navbar from "@/src/components/Navbar";
import { useCart, type CartItem } from "@/src/context/CartContext";
import type { Tenant, TenantId } from "@/src/lib/products";
import { calculateCartTotals, checkoutConfig, createMockOrder, type CheckoutAddress, type CheckoutPaymentMethod, type MockOrder } from "@/src/lib/checkout";
import { checkoutOrderToCustomerOrder, loadCustomerData, loadCustomerSession, saveCustomerData, type CustomerAddress, type CustomerData } from "@/src/lib/customers";

const blankAddress: CheckoutAddress = { recipient: "", phone: "", postalCode: "", state: "", municipality: "", neighborhood: "", street: "", references: "" };
const steps = ["Dirección", "Entrega", "Pago", "Resumen", "Confirmación"];
const money = (amount: number) => `$${amount.toFixed(2)}`;

function StepProgress({ current }: { current: number }) {
  return <ol className="checkout-steps" aria-label="Progreso de compra">{steps.map((label, index) => {
    const number = index + 1;
    const done = current > number;
    return <li key={label} className={`${current === number ? "is-current" : ""}${done ? " is-done" : ""}`} aria-current={current === number ? "step" : undefined}><span className="step-number">{done ? <Check size={15} /> : number}</span><span className="step-label">{label}</span></li>;
  })}</ol>;
}

function TotalsCard({ items, deliveryCost, tenantName }: { items: CartItem[]; deliveryCost: number; tenantName: string }) {
  const totals = calculateCartTotals(items, deliveryCost);
  return <aside className="checkout-totals"><span className="eyebrow">{tenantName}</span><h2>Resumen de compra</h2><div className="checkout-totals-lines"><div><span>Subtotal</span><strong>{money(totals.subtotal)}</strong></div><div><span>Descuentos</span><strong className="summary-discount">−{money(totals.discounts)}</strong></div><div><span>Envío estimado</span><strong>{money(deliveryCost)}</strong></div></div><div className="checkout-grand-total"><span>Total estimado</span><strong>{money(totals.total)}</strong></div><p>El total es una estimación de prueba y no genera un cobro.</p></aside>;
}

function AddressForm({ address, tenantSlug, email, savedAddresses, selectedAddressId, onEmailChange, onUseSaved, onChange, onSubmit }: { address: CheckoutAddress; tenantSlug: string; email: string; savedAddresses: CustomerAddress[]; selectedAddressId: string; onEmailChange: (value: string) => void; onUseSaved: (id: string) => void; onChange: (field: keyof CheckoutAddress, value: string) => void; onSubmit: (event: FormEvent<HTMLFormElement>) => void }) {
  return <form className="checkout-panel" onSubmit={onSubmit}>
    <div className="checkout-panel-heading"><span className="checkout-panel-icon"><Home size={19} /></span><div><span className="eyebrow">Paso 1</span><h2>Dirección de entrega</h2><p>Cuéntanos a quién y dónde entregamos el pedido de prueba.</p></div></div>
    {savedAddresses.length > 0 && <label className="mb-3 flex flex-col gap-1.5 text-[11px] font-bold text-[#536257]">Usar una dirección guardada<select className="min-h-[42px] w-full rounded-md border border-[#e2e8e0] bg-[#fcfdfa] px-3 text-xs font-normal text-[#24352b] outline-none focus:border-[#9db698] focus:ring-[3px] focus:ring-[#edf4eb]" value={selectedAddressId} onChange={(event) => onUseSaved(event.target.value)}><option value="">Ingresar otra dirección</option>{savedAddresses.map((saved) => <option key={saved.id} value={saved.id}>{saved.label} · {saved.street}</option>)}</select></label>}
    <div className="address-fields">
      <label className="field field-full">Correo electrónico<input autoComplete="email" type="email" required maxLength={120} value={email} onChange={(event) => onEmailChange(event.target.value)} placeholder="tu@correo.com" /></label>
      <label className="field field-full">Nombre del destinatario<input autoComplete="name" required maxLength={90} value={address.recipient} onChange={(event) => onChange("recipient", event.target.value)} placeholder="Nombre y apellido" /></label>
      <label className="field">Teléfono<input autoComplete="tel" inputMode="numeric" type="tel" required pattern="[0-9]{10}" maxLength={10} value={address.phone} onChange={(event) => onChange("phone", event.target.value.replace(/\D/g, ""))} placeholder="10 dígitos" /><small>Usa 10 dígitos, sin espacios.</small></label>
      <label className="field">Código postal<input autoComplete="postal-code" inputMode="numeric" required pattern="[0-9]{5}" maxLength={5} value={address.postalCode} onChange={(event) => onChange("postalCode", event.target.value.replace(/\D/g, ""))} placeholder="00000" /></label>
      <label className="field">Estado<input autoComplete="address-level1" required maxLength={60} value={address.state} onChange={(event) => onChange("state", event.target.value)} placeholder="Estado" /></label>
      <label className="field">Municipio<input autoComplete="address-level2" required maxLength={70} value={address.municipality} onChange={(event) => onChange("municipality", event.target.value)} placeholder="Municipio o alcaldía" /></label>
      <label className="field">Colonia<input autoComplete="address-level3" required maxLength={80} value={address.neighborhood} onChange={(event) => onChange("neighborhood", event.target.value)} placeholder="Colonia" /></label>
      <label className="field field-full">Calle y número<input autoComplete="street-address" required maxLength={120} value={address.street} onChange={(event) => onChange("street", event.target.value)} placeholder="Calle, número exterior e interior" /></label>
      <label className="field field-full">Referencias de entrega <span className="field-optional">Opcional</span><textarea rows={3} maxLength={240} value={address.references} onChange={(event) => onChange("references", event.target.value)} placeholder="Color de fachada, entre calles, etc." /></label>
    </div>
    <div className="checkout-actions"><Link href={`/cart/${tenantSlug}`} className="button button-outline"><ArrowLeft size={16} /> Volver al carrito</Link><button className="button button-primary" type="submit">Continuar a entrega <ArrowRight size={17} /></button></div>
  </form>;
}

export default function CheckoutFlow({ tenant }: { tenant: Tenant }) {
  const { carts, hydrated, clearCart } = useCart();
  const cart = carts[tenant.id] ?? [];
  const config = checkoutConfig[tenant.id];
  const [step, setStep] = useState(1);
  const [address, setAddress] = useState<CheckoutAddress>(blankAddress);
  const [buyerEmail, setBuyerEmail] = useState("");
  const [customerData, setCustomerData] = useState<CustomerData | null>(null);
  const [signedCustomerId, setSignedCustomerId] = useState<string | null>(null);
  const [selectedAddressId, setSelectedAddressId] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<CheckoutPaymentMethod>("bank-transfer");
  const [order, setOrder] = useState<MockOrder | null>(null);
  useEffect(() => {
    const data = loadCustomerData();
    const customerId = loadCustomerSession();
    const customer = data.customers.find((item) => item.id === customerId);
    // Local storage is read after hydration so saved addresses never alter server markup.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCustomerData(data);
    setSignedCustomerId(customer?.id ?? null);
    if (customer) {
      setBuyerEmail(customer.email);
      const saved = customer.addresses.find((item) => item.isDefault) ?? customer.addresses[0];
      if (saved) { setSelectedAddressId(saved.id); setAddress({ recipient: saved.recipient, phone: saved.phone, postalCode: saved.postalCode, state: saved.state, municipality: saved.municipality, neighborhood: saved.neighborhood, street: saved.street, references: saved.references }); }
    }
  }, []);
  const savedAddresses = customerData?.customers.find((item) => item.id === signedCustomerId)?.addresses ?? [];
  const updateAddress = (field: keyof CheckoutAddress, value: string) => setAddress((current) => ({ ...current, [field]: value }));
  const useSavedAddress = (id: string) => {
    setSelectedAddressId(id);
    const saved = savedAddresses.find((item) => item.id === id);
    if (saved) setAddress({ recipient: saved.recipient, phone: saved.phone, postalCode: saved.postalCode, state: saved.state, municipality: saved.municipality, neighborhood: saved.neighborhood, street: saved.street, references: saved.references });
  };
  const submitAddress = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); setStep(2); };
  const shippingCost = config.delivery.available ? config.delivery.cost : 0;
  const totals = calculateCartTotals(cart, shippingCost);

  const createOrder = () => {
    const snapshot = createMockOrder({
      tenantId: tenant.id,
      tenantName: tenant.name,
      customerName: address.recipient,
      customerEmail: buyerEmail.trim(),
      customerId: signedCustomerId ?? undefined,
      address: { ...address },
      deliveryMethod: "home-delivery",
      paymentMethod,
      deliveryEstimate: config.delivery.estimate,
      items: cart.map(({ id, name, image, unit, price, previousPrice, quantity }) => ({ id, name, image, unit, price, previousPrice, quantity })),
      subtotal: totals.subtotal,
      discounts: totals.discounts,
      productsTotal: totals.productsTotal,
      deliveryCost: shippingCost,
      total: totals.total,
    });
    setOrder(snapshot);
    if (customerData) {
      const customer = customerData.customers.find((item) => item.id === signedCustomerId);
      const savedOrder = checkoutOrderToCustomerOrder(snapshot, { name: address.recipient, email: buyerEmail.trim(), customerId: customer?.id });
      saveCustomerData({ ...customerData, orders: [savedOrder, ...customerData.orders] });
    }
    clearCart(tenant.id);
    setStep(5);
  };

  if (!hydrated) return <div className="storefront"><Navbar tenant={tenant} /><main className="page-wrap checkout-main"><div className="checkout-loading">Preparando tu compra...</div></main></div>;
  if (step !== 5 && cart.length === 0) return <div className="storefront"><Navbar tenant={tenant} /><main className="page-wrap checkout-main"><section className="cart-empty checkout-empty"><span className="cart-empty-icon"><FileText size={27} /></span><h2>Este carrito no tiene productos</h2><p>La compra se mantiene asociada a {tenant.shortName}.</p><Link className="button button-primary" href={`/tienda/${tenant.slug}`}>Volver a la tienda</Link></section></main></div>;

  return <div className="storefront checkout-page">
    <Navbar tenant={tenant} />
    <main className="page-wrap checkout-main">
      {step < 5 && <Link href={`/cart/${tenant.slug}`} className="back-link checkout-top-back"><ArrowLeft size={17} /> Volver al carrito de {tenant.shortName}</Link>}
      <div className="checkout-heading"><div><span className="eyebrow">Compra asociada a {tenant.shortName}</span><h1>{step === 5 ? "Pedido de prueba" : "Finaliza tu compra"}</h1><p>Este flujo de prueba corresponde a <strong>{tenant.name}</strong>. Puedes comprar como invitado; no necesitas crear una cuenta.</p></div><span className="branch-lock"><ShieldCheck size={17} /> Sucursal fija durante esta compra</span></div>
      <StepProgress current={step} />

      {step === 5 && order ? <section className="confirmation-card">
        <div className="confirmation-success"><span><CheckCircle2 size={32} /></span><div><span className="eyebrow">Confirmación de prueba</span><h2>Tu resumen quedó listo</h2><p>Esta confirmación es solo una demostración. No se envió un pedido real a la sucursal ni se realizó ningún cobro.</p></div></div>
        <div className="order-number-box"><span>Número de orden de prueba</span><strong>{order.orderNumber}</strong><small>{order.tenantName}</small></div>
        <div className="confirmation-grid"><div><h3>Entrega estimada</h3><p>{order.deliveryEstimate}</p><small>{order.address.recipient} · {order.address.phone}</small><small>{order.customerEmail}</small><small>{order.address.street}, {order.address.neighborhood}, {order.address.municipality}, {order.address.state}, C.P. {order.address.postalCode}</small></div><div><h3>Método de pago seleccionado</h3><p>{order.paymentMethod === "bank-transfer" ? "Transferencia bancaria" : "Efectivo al recibir"}</p><small>{order.paymentMethod === "bank-transfer" ? "Los datos bancarios eran ficticios. No transfieras dinero." : "No se realizó ningún cobro en efectivo."}</small></div></div>
        <div className="confirmation-items"><h3>Productos de este pedido de prueba</h3>{order.items.map((item) => <div className="confirmation-line" key={item.id}><span>{item.name} <small>× {item.quantity} · {item.unit}</small></span><strong>{money(item.price * item.quantity)}</strong></div>)}</div>
        <div className="confirmation-totals"><span>Subtotal <b>{money(order.subtotal)}</b></span><span>Descuentos <b>−{money(order.discounts)}</b></span><span>Envío <b>{money(order.deliveryCost)}</b></span><strong>Total estimado <b>{money(order.total)}</b></strong></div>
        <div className="confirmation-actions"><Link href={`/tienda/${tenant.slug}`} className="button button-primary">Volver a {tenant.shortName}</Link><Link href="/" className="checkout-secondary-link">Ir a Inicio</Link></div>
      </section> : <div className="checkout-layout">
        <div className="checkout-step-content">
          {step === 1 && <AddressForm address={address} tenantSlug={tenant.slug} email={buyerEmail} savedAddresses={savedAddresses} selectedAddressId={selectedAddressId} onEmailChange={setBuyerEmail} onUseSaved={useSavedAddress} onChange={updateAddress} onSubmit={submitAddress} />}
          {step === 2 && <section className="checkout-panel"><div className="checkout-panel-heading"><span className="checkout-panel-icon"><Truck size={19} /></span><div><span className="eyebrow">Paso 2</span><h2>Método de entrega</h2><p>Disponibilidad de acuerdo con la cobertura de {tenant.shortName}.</p></div></div>{config.delivery.available ? <label className="delivery-option"><input type="radio" name="delivery" checked readOnly /><span className="delivery-option-icon"><Truck size={20} /></span><span className="delivery-option-copy"><strong>Entrega a domicilio</strong><small>{config.delivery.areaNote}</small><small>Dirección: {address.street}, {address.neighborhood}, {address.municipality}</small></span><span className="delivery-option-price">{money(config.delivery.cost)}</span></label> : <div className="delivery-unavailable"><MapPin size={20} /><span><strong>Entrega a domicilio no disponible</strong><small>Esta opción aparece como no disponible en los datos de ejemplo.</small></span></div>}<div className="delivery-estimate"><Clock3 size={17} /><span>Tiempo estimado</span><strong>{config.delivery.estimate}</strong></div><div className="checkout-actions"><button className="button button-outline" type="button" onClick={() => setStep(1)}><ArrowLeft size={16} /> Volver</button><button className="button button-primary" type="button" disabled={!config.delivery.available} onClick={() => setStep(3)}>Continuar a pago <ArrowRight size={17} /></button></div></section>}
          {step === 3 && <section className="checkout-panel">
            <div className="checkout-panel-heading"><span className="checkout-panel-icon"><CreditCard size={19} /></span><div><span className="eyebrow">Paso 3</span><h2>Método de pago</h2><p>Elige cómo prefieres pagar este pedido de prueba.</p></div></div>
            <label className={`payment-option${paymentMethod === "bank-transfer" ? " is-selected" : ""}`}><input type="radio" name="payment" value="bank-transfer" checked={paymentMethod === "bank-transfer"} onChange={() => setPaymentMethod("bank-transfer")} /><span className={`payment-radio${paymentMethod === "bank-transfer" ? " is-checked" : ""}`}>{paymentMethod === "bank-transfer" && <Check size={12} />}</span><span className="payment-option-copy"><strong>Transferencia bancaria</strong><small>Datos correspondientes a {tenant.shortName}</small></span><span className="payment-option-mark">Disponible</span></label>
            {paymentMethod === "bank-transfer" && <div className="bank-details"><div className="bank-demo-note"><ShieldCheck size={16} /> Datos bancarios ficticios. No realices una transferencia.</div><dl><div><dt>Banco</dt><dd>{config.bankTransfer.bank}</dd></div><div><dt>Beneficiario</dt><dd>{config.bankTransfer.beneficiary}</dd></div><div><dt>CLABE</dt><dd>{config.bankTransfer.clabe}</dd></div><div><dt>Cuenta</dt><dd>{config.bankTransfer.account}</dd></div></dl></div>}
            <label className={`payment-option cash-payment-option${paymentMethod === "cash" ? " is-selected" : ""}`}><input type="radio" name="payment" value="cash" checked={paymentMethod === "cash"} onChange={() => setPaymentMethod("cash")} /><span className={`payment-radio${paymentMethod === "cash" ? " is-checked" : ""}`}>{paymentMethod === "cash" && <Check size={12} />}</span><span className="cash-payment-icon"><Banknote size={19} /></span><span className="payment-option-copy"><strong>Efectivo al recibir</strong><small>Pago en efectivo al momento de la entrega.</small></span><span className="payment-option-mark">Disponible</span></label>
            {paymentMethod === "cash" && <p className="cash-demo-note">Método de pago de ejemplo. No se solicitará ni cobrará dinero en esta demostración.</p>}
            <button className="payment-option payment-option-disabled" type="button" disabled><CreditCard size={19} /><span className="payment-option-copy"><strong>Tarjeta bancaria</strong><small>Disponible en una fase futura</small></span><span className="payment-option-mark">Próximamente</span></button>
            <div className="checkout-actions"><button className="button button-outline" type="button" onClick={() => setStep(2)}><ArrowLeft size={16} /> Volver</button><button className="button button-primary" type="button" onClick={() => setStep(4)}>Revisar pedido <ArrowRight size={17} /></button></div>
          </section>}
          {step === 4 && <section className="checkout-panel">
            <div className="checkout-panel-heading"><span className="checkout-panel-icon"><FileText size={19} /></span><div><span className="eyebrow">Paso 4</span><h2>Revisa tu pedido</h2><p>Confirma los datos de entrega, productos y estimación.</p></div></div>
            <div className="review-block"><div className="review-block-heading"><h3>Entrega a domicilio</h3><button type="button" onClick={() => setStep(1)}>Editar dirección</button></div><p><strong>{address.recipient}</strong> · {address.phone} · {buyerEmail}</p><p>{address.street}, {address.neighborhood}, {address.municipality}, {address.state}, C.P. {address.postalCode}</p>{address.references && <p>Referencia: {address.references}</p>}<small>{config.delivery.estimate} · {money(shippingCost)} de envío</small></div>
            <div className="review-block"><div className="review-block-heading"><h3>{paymentMethod === "bank-transfer" ? "Transferencia bancaria" : "Efectivo al recibir"}</h3><button type="button" onClick={() => setStep(3)}>Editar pago</button></div>{paymentMethod === "bank-transfer" ? <><p>{config.bankTransfer.bank} · {config.bankTransfer.beneficiary}</p><small>Los datos de ejemplo se muestran solo como referencia visual.</small></> : <><p>Pago en efectivo al recibir.</p><small>Preferencia guardada para este pedido de prueba; no se realizará cobro.</small></>}</div>
            <div className="review-products"><h3>Productos ({cart.reduce((sum, item) => sum + item.quantity, 0)})</h3>{cart.map((item) => <div className="review-product" key={item.id}><div className="review-product-photo" style={{ backgroundImage: `url("${item.image}")` }} /><span><strong>{item.name}</strong><small>{item.quantity} × {item.unit}{item.previousPrice && item.previousPrice > item.price && <em>Precio promo. {money(item.price)} (antes {money(item.previousPrice)})</em>}</small></span><b>{money(item.price * item.quantity)}</b></div>)}</div>
            <div className="checkout-actions"><button className="button button-outline" type="button" onClick={() => setStep(3)}><ArrowLeft size={16} /> Volver</button><button className="button button-primary" type="button" onClick={createOrder}>Generar confirmación de prueba <ArrowRight size={17} /></button></div><p className="test-order-notice">Al continuar solo verás una confirmación de prueba; no se enviará el pedido y no se realizará ningún cobro.</p>
          </section>}
        </div>
        <div className="checkout-sidebar"><TotalsCard items={cart} deliveryCost={shippingCost} tenantName={tenant.shortName} /><div className="checkout-privacy"><ShieldCheck size={17} /><span>Esta compra es una demostración local. No compartimos ni enviamos tus datos.</span></div></div>
      </div>}
    </main>
    <footer className="cart-footer"><div className="page-wrap"><span className="checkout-footer-brand"><Leaf size={17} /> La Huerta · {tenant.shortName}</span><span>Compra de prueba</span></div></footer>
  </div>;
}

