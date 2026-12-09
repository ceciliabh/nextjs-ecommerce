"use client";

import { useState, type FormEvent } from "react";
import { Banknote, Check, CheckCircle2, Clock3, CreditCard, FileText, MapPin, PackageCheck, Phone, Scale, Truck, UserRound, X } from "lucide-react";
import type { AdminOrder, AdminOrderItem, AdminOrderStatus } from "@/src/lib/adminOrders";
import { getOrderAmounts, statusLabels, workflowStatuses } from "@/src/lib/adminOrders";

const money = (amount: number) => `$${amount.toFixed(2)}`;
const formatTime = (value: string) => new Date(value).toLocaleString("es-MX", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });

function getLineAmount(item: AdminOrderItem) {
  const quantity = item.actualQuantity ?? item.quantity;
  return quantity * (item.unitPrice - item.discountPerUnit);
}

interface Props {
  order: AdminOrder;
  onClose: () => void;
  onUpdateWeight: (orderId: string, itemId: string, actualQuantity?: number) => void;
  onChangeStatus: (orderId: string, status: AdminOrderStatus, reason?: string) => void;
}

export default function OrderDetailsDrawer({ order, onClose, onUpdateWeight, onChangeStatus }: Props) {
  const [weightInputs, setWeightInputs] = useState<Record<string, string>>({});
  const [transitionError, setTransitionError] = useState("");
  const [resolutionKind, setResolutionKind] = useState<"rejected" | "cancelled" | null>(null);
  const [resolutionReason, setResolutionReason] = useState("");
  const [resolutionError, setResolutionError] = useState("");
  const amounts = getOrderAmounts(order);
  const statusIndex = workflowStatuses.indexOf(order.status);
  const nextStatus = statusIndex >= 0 ? workflowStatuses[statusIndex + 1] : undefined;
  const isTerminal = order.status === "delivered" || order.status === "rejected" || order.status === "cancelled";

  const updateWeight = (item: AdminOrderItem, value: string) => {
    const inputKey = `${order.id}:${item.id}`;
    setWeightInputs((current) => ({ ...current, [inputKey]: value }));
    if (!value.trim()) {
      onUpdateWeight(order.id, item.id, undefined);
      return;
    }
    const quantity = Number(value);
    onUpdateWeight(order.id, item.id, Number.isFinite(quantity) && quantity > 0 ? quantity : undefined);
  };

  const advanceOrder = () => {
    if (!nextStatus) return;
    if (order.status === "preparing") {
      const missingWeights = order.items.some((item) => item.weighed && (!item.actualQuantity || item.actualQuantity <= 0));
      if (missingWeights) {
        setTransitionError("Registra una cantidad real mayor que cero para cada producto pesable antes de marcarlo listo.");
        return;
      }
    }
    setTransitionError("");
    onChangeStatus(order.id, nextStatus);
  };

  const submitResolution = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const reason = resolutionReason.trim();
    if (reason.length < 8) {
      setResolutionError("Escribe un motivo de al menos 8 caracteres.");
      return;
    }
    if (!resolutionKind) return;
    onChangeStatus(order.id, resolutionKind, reason);
    setResolutionKind(null);
    setResolutionReason("");
    setResolutionError("");
  };

  return <>
    <div className="admin-drawer-backdrop" onClick={onClose} />
    <aside className="order-drawer" role="dialog" aria-modal="true" aria-labelledby="order-detail-title">
      <header className="order-drawer-header"><div><span className="admin-eyebrow">Detalle del pedido</span><h2 id="order-detail-title">{order.orderNumber}</h2><span className="order-detail-date"><Clock3 size={13} /> {formatTime(order.createdAt)}</span></div><button type="button" className="icon-button" aria-label="Cerrar detalle" onClick={onClose}><X size={19} /></button></header>
      <div className="order-drawer-body">
        <div className="order-detail-status-row"><span className={`admin-status-badge status-${order.status.replaceAll("_", "-")}`}>{statusLabels[order.status]}</span><span className="order-detail-branch">Pedido de sucursal</span></div>
        <section className="order-detail-section"><h3><UserRound size={16} /> Cliente</h3><strong>{order.customerName}</strong><a href={`tel:${order.phone.replace(/\s/g, "")}`}><Phone size={14} /> {order.phone}</a></section>
        <section className="order-detail-section"><h3><MapPin size={16} /> Dirección de entrega</h3><p>{order.address}</p></section>
        <section className="order-detail-section"><h3><PackageCheck size={16} /> Productos y cantidades</h3><div className="admin-order-lines">{order.items.map((item) => <article className="admin-order-line" key={item.id}>
          <div className="admin-order-line-main"><div><strong>{item.name}</strong><small>Solicitado: {item.quantity} {item.unit} · {money(item.unitPrice)} / {item.unit}</small>{item.discountPerUnit > 0 && <small className="admin-line-discount">Descuento: {money(item.discountPerUnit)} por {item.unit}</small>}</div><b>{money(getLineAmount(item))}</b></div>
          {item.weighed && order.status === "preparing" && <label className="actual-weight-field"><span><Scale size={14} /> Cantidad real ({item.unit})</span><input type="number" inputMode="decimal" min="0.01" step="0.01" value={weightInputs[`${order.id}:${item.id}`] ?? item.actualQuantity?.toString() ?? ""} onChange={(event) => updateWeight(item, event.target.value)} placeholder="0.00" /></label>}
          {item.weighed && order.status !== "preparing" && item.actualQuantity !== undefined && <small className="actual-quantity-label">Cantidad real registrada: {item.actualQuantity.toFixed(2)} {item.unit}</small>}
        </article>)}</div></section>
        <section className="admin-payment-card"><h3>{order.paymentMethod === "Transferencia bancaria" ? <CreditCard size={16} /> : <Banknote size={16} />} Método de pago</h3><strong>{order.paymentMethod}</strong>{order.paymentMethod === "Transferencia bancaria" ? order.paymentProof ? <div className="proof-info"><FileText size={15} /><div><b>{order.paymentProof.fileName}</b><small>Recibido {formatTime(order.paymentProof.uploadedAt)} · {money(order.paymentProof.amount)}</small></div><span>Mock</span></div> : <p className="proof-pending">Comprobante pendiente de recepción.</p> : <p className="proof-pending">No requiere comprobante de transferencia.</p>}</section>
        {order.observation && <section className="admin-observation"><span>Observaciones del cliente</span><p>“{order.observation}”</p></section>}
        {order.resolutionReason && <section className="admin-resolution-note"><span>{order.status === "rejected" ? "Motivo del rechazo" : "Motivo de cancelación"}</span><p>{order.resolutionReason}</p></section>}
        <section className="order-detail-section"><h3><CheckCircle2 size={16} /> Flujo del pedido</h3><ol className="order-timeline">{workflowStatuses.map((status, index) => <li key={status} className={`${index < statusIndex ? "is-complete" : ""}${index === statusIndex ? " is-active" : ""}`}><span className="timeline-marker">{index < statusIndex ? <Check size={12} /> : index === statusIndex ? <span /> : null}</span><span>{statusLabels[status]}</span></li>)}</ol>{(order.status === "rejected" || order.status === "cancelled") && <div className="terminal-status-note">Pedido {statusLabels[order.status].toLowerCase()}.</div>}</section>
        {!isTerminal && <section className="admin-order-actions"><h3>Acciones</h3>{transitionError && <p className="transition-error">{transitionError}</p>}{nextStatus && <button className="admin-primary-action" type="button" onClick={advanceOrder}>{order.status === "on_the_way" ? <CheckCircle2 size={16} /> : order.status === "preparing" ? <PackageCheck size={16} /> : <Truck size={16} />}{order.status === "on_the_way" ? "Marcar como entregado" : `Avanzar a: ${statusLabels[nextStatus]}`}</button>}<button className="admin-danger-action" type="button" onClick={() => { setResolutionKind(order.status === "pending_confirmation" ? "rejected" : "cancelled"); setResolutionReason(""); setResolutionError(""); }}>{order.status === "pending_confirmation" ? "Rechazar pedido" : "Cancelar pedido"}</button></section>}
      </div>
    </aside>

    {resolutionKind && <div className="resolution-modal-backdrop" onClick={() => setResolutionKind(null)}><form className="resolution-modal" role="dialog" aria-modal="true" aria-labelledby="resolution-title" onClick={(event) => event.stopPropagation()} onSubmit={submitResolution}>
      <header><div><span className="admin-eyebrow">{resolutionKind === "rejected" ? "Rechazo de pedido" : "Cancelación de pedido"}</span><h2 id="resolution-title">{resolutionKind === "rejected" ? "¿Por qué se rechaza?" : "¿Por qué se cancela?"}</h2></div><button type="button" className="icon-button" aria-label="Cerrar" onClick={() => setResolutionKind(null)}><X size={18} /></button></header>
      <p>El motivo quedará guardado en el registro mock de {order.orderNumber}.</p>
      <label className="resolution-reason-field">Motivo<textarea required minLength={8} maxLength={240} rows={4} value={resolutionReason} onChange={(event) => setResolutionReason(event.target.value)} placeholder="Describe brevemente el motivo" /></label>
      {resolutionError && <p className="resolution-error">{resolutionError}</p>}
      <div className="resolution-modal-actions"><button className="admin-secondary-action" type="button" onClick={() => setResolutionKind(null)}>Volver</button><button className="admin-danger-action" type="submit">{resolutionKind === "rejected" ? "Confirmar rechazo" : "Confirmar cancelación"}</button></div>
    </form></div>}
  </>;
}

