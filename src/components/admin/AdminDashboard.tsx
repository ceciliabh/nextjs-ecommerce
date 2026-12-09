"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Bell, CalendarDays, CheckCircle2, ChevronRight, ClipboardList, Clock3, Filter, FileText, LayoutDashboard, Leaf, MapPin, PackageCheck, Search, Store, Truck } from "lucide-react";
import type { Branch, BranchId } from "@/src/lib/products";
import { branches, getBranch } from "@/src/lib/products";
import { createMockOrders, getLocalDateKey, getOrderAmounts, statusLabels, type AdminOrder, type AdminOrderStatus } from "@/src/lib/adminOrders";
import OrderDetailsDrawer from "@/src/components/admin/OrderDetailsDrawer";

const money = (amount: number) => `$${amount.toFixed(2)}`;
const formatDateTime = (value: string) => new Date(value).toLocaleString("es-MX", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
const seedDate = "2026-12-09";

function initialOrders() {
  const mock = createMockOrders(seedDate);
  return [...mock["sucursal-a"], ...mock["sucursal-b"]];
}

export default function AdminDashboard({ fixedBranch }: { fixedBranch?: Branch }) {
  const isGeneralAdmin = !fixedBranch;
  const [branchChoice, setBranchChoice] = useState<BranchId>(fixedBranch?.id ?? "sucursal-a");
  const branchId = fixedBranch?.id ?? branchChoice;
  const branch = fixedBranch ?? getBranch(branchId)!;
  const [orders, setOrders] = useState<AdminOrder[]>(initialOrders);
  const [today, setToday] = useState(seedDate);
  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | AdminOrderStatus>("all");
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  useEffect(() => {
    const currentDate = getLocalDateKey();
    const currentMockOrders = createMockOrders(currentDate);
    setToday(currentDate);
    setOrders([...currentMockOrders["sucursal-a"], ...currentMockOrders["sucursal-b"]]);
  }, []);

  const branchOrders = useMemo(() => orders.filter((order) => order.branchId === branchId).sort((a, b) => b.createdAt.localeCompare(a.createdAt)), [orders, branchId]);
  const query = search.trim().toLocaleLowerCase("es-MX");
  const filteredOrders = branchOrders.filter((order) => {
    const matchesQuery = !query || order.orderNumber.toLocaleLowerCase("es-MX").includes(query) || order.customerName.toLocaleLowerCase("es-MX").includes(query);
    const matchesDate = !dateFilter || order.createdAt.slice(0, 10) === dateFilter;
    const matchesStatus = statusFilter === "all" || order.status === statusFilter;
    return matchesQuery && matchesDate && matchesStatus;
  });
  const selectedOrder = branchOrders.find((order) => order.id === selectedOrderId) ?? null;
  const todayOrders = branchOrders.filter((order) => order.createdAt.slice(0, 10) === today);
  const metrics = [
    { label: "Pedidos nuevos", value: todayOrders.length, caption: "Recibidos hoy", icon: <ClipboardList size={18} />, tone: "moss" },
    { label: "Pendientes de confirmación", value: branchOrders.filter((order) => order.status === "pending_confirmation").length, caption: "Requieren revisión", icon: <Clock3 size={18} />, tone: "amber" },
    { label: "En preparación", value: branchOrders.filter((order) => order.status === "preparing").length, caption: "En la sucursal", icon: <PackageCheck size={18} />, tone: "blue" },
    { label: "En camino", value: branchOrders.filter((order) => order.status === "on_the_way").length, caption: "Con el repartidor", icon: <Truck size={18} />, tone: "violet" },
    { label: "Entregados hoy", value: todayOrders.filter((order) => order.status === "delivered").length, caption: "Completados hoy", icon: <CheckCircle2 size={18} />, tone: "green" },
  ];

  const updateOrderStatus = (orderId: string, status: AdminOrderStatus, reason?: string) => {
    setOrders((current) => current.map((order) => order.id === orderId ? { ...order, status, ...(reason ? { resolutionReason: reason } : {}) } : order));
  };

  const updateActualWeight = (orderId: string, itemId: string, actualQuantity?: number) => {
    setOrders((current) => current.map((order) => order.id !== orderId ? order : {
      ...order,
      items: order.items.map((item) => item.id === itemId ? { ...item, actualQuantity } : item),
    }));
  };

  const handleBranchChange = (value: BranchId) => {
    setBranchChoice(value);
    setSelectedOrderId(null);
  };

  const clearFilters = () => { setSearch(""); setDateFilter(""); setStatusFilter("all"); };
  const formattedToday = new Date(`${today}T12:00:00`).toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long" });

  return <div className="admin-app">
    <aside className="admin-sidebar">
      <Link href="/" className="admin-brand"><span className="admin-brand-mark"><Leaf size={21} /></span><span><strong>la huerta</strong><small>ADMINISTRACIÓN</small></span></Link>
      <div className="admin-nav-label">GESTIÓN</div>
      <nav className="admin-nav" aria-label="Navegación administrativa">
        <a href="#admin-overview" className="admin-nav-item is-active"><LayoutDashboard size={17} /> Resumen</a>
        <a href="#admin-orders" className="admin-nav-item"><ClipboardList size={17} /> Pedidos <span>{branchOrders.length}</span></a>
      </nav>
      <div className="admin-sidebar-bottom">
        <div className="admin-sidebar-branch"><span className="sidebar-branch-icon"><Store size={17} /></span><span><small>SUCURSAL ACTIVA</small><strong>{branch.shortName}</strong></span></div>
        <Link href={`/tienda/${branch.id}`} className="admin-store-link"><MapPin size={15} /> Ver tienda</Link>
        <div className="admin-demo-tag"><span /> Panel de demostración</div>
      </div>
    </aside>

    <div className="admin-main-column">
      <header className="admin-topbar"><div className="admin-breadcrumb"><span>La Huerta</span><ChevronRight size={14} /><strong>Panel administrativo</strong>{!isGeneralAdmin && <><ChevronRight size={14} /><span>{branch.shortName}</span></>}</div><div className="admin-topbar-actions"><span className="admin-online-pill"><i /> Datos mock</span>{isGeneralAdmin ? <label className="admin-branch-picker"><span>Vista general · sucursal</span><select value={branchId} onChange={(event) => handleBranchChange(event.target.value as BranchId)} aria-label="Simular sucursal para administrador general">{branches.map((item) => <option key={item.id} value={item.id}>{item.shortName}</option>)}</select></label> : <span className="admin-fixed-branch"><Store size={15} /> {branch.name}</span>}<button className="admin-notification-button" type="button" aria-label="Notificaciones mock"><Bell size={17} /><i /></button></div></header>

      <main className="admin-page-content">
        <section className="admin-page-heading"><div><span className="admin-eyebrow">{isGeneralAdmin ? "ADMINISTRADOR GENERAL · VISTA SIMULADA" : `PANEL DE ${branch.shortName.toUpperCase()}`}</span><h1>Resumen de pedidos</h1><p>Hola, equipo de {branch.shortName}. Aquí está la actividad de tu sucursal.</p></div><div className="admin-current-date"><CalendarDays size={16} /><span>{formattedToday}</span></div></section>

        <section className="admin-metrics-grid" id="admin-overview" aria-label="Indicadores de pedidos">{metrics.map((metric) => <article className="admin-metric-card" key={metric.label}><div className={`admin-metric-icon tone-${metric.tone}`}>{metric.icon}</div><div className="admin-metric-label">{metric.label}</div><div className="admin-metric-value">{metric.value}</div><div className="admin-metric-caption">{metric.caption}</div></article>)}</section>

        <section className="admin-orders-section" id="admin-orders">
          <div className="admin-section-heading"><div><span className="admin-eyebrow">OPERACIÓN DIARIA</span><h2>Pedidos de {branch.shortName}</h2><p>Consulta los pedidos y actualiza su avance operativo.</p></div><span className="admin-orders-total"><ClipboardList size={15} /> {branchOrders.length} pedidos</span></div>
          <div className="admin-filters"><label className="admin-search-field"><Search size={17} /><input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar pedido o cliente" aria-label="Buscar por número de pedido o cliente" /></label><label className="admin-filter-field"><CalendarDays size={15} /><span className="sr-only">Filtrar por fecha</span><input type="date" value={dateFilter} onChange={(event) => setDateFilter(event.target.value)} aria-label="Filtrar pedidos por fecha" /></label><label className="admin-filter-field"><Filter size={15} /><span className="sr-only">Filtrar por estado</span><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as "all" | AdminOrderStatus)} aria-label="Filtrar pedidos por estado"><option value="all">Todos los estados</option>{Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label><button className="admin-clear-filters" type="button" onClick={clearFilters}>Limpiar</button></div>

          <div className="admin-table-card"><div className="admin-table-scroll"><table className="admin-orders-table"><thead><tr><th>Número de pedido</th><th>Fecha y hora</th><th>Cliente</th><th>Total</th><th>Método de pago</th><th>Estado</th><th><span className="sr-only">Acción</span></th></tr></thead><tbody>{filteredOrders.map((order) => {
            const amounts = getOrderAmounts(order);
            return <tr key={order.id} className={selectedOrderId === order.id ? "is-selected" : ""}>
              <td><button type="button" className="admin-order-number" onClick={() => setSelectedOrderId(order.id)}>{order.orderNumber}</button>{order.paymentProof && <small className="admin-proof-table-mark"><FileText size={11} /> Comprobante</small>}</td>
              <td className="admin-order-date">{formatDateTime(order.createdAt)}</td>
              <td><span className="admin-client-name">{order.customerName}</span><small className="admin-client-phone">{order.phone}</small></td>
              <td className="admin-order-total">{money(amounts.total)}</td>
              <td><span className={`admin-payment-pill${order.paymentMethod === "Efectivo al recibir" ? " cash" : " transfer"}`}>{order.paymentMethod === "Efectivo al recibir" ? "Efectivo" : "Transferencia"}</span></td>
              <td><span className={`admin-status-badge status-${order.status.replaceAll("_", "-")}`}>{statusLabels[order.status]}</span></td>
              <td><button type="button" className="admin-detail-button" onClick={() => setSelectedOrderId(order.id)} aria-label={`Ver detalle de ${order.orderNumber}`}><ChevronRight size={17} /></button></td>
            </tr>;
          })}{filteredOrders.length === 0 && <tr><td colSpan={7}><div className="admin-table-empty"><span><Search size={20} /></span><strong>No hay pedidos con esos filtros</strong><small>Modifica la búsqueda o limpia los filtros para ver más pedidos.</small><button type="button" onClick={clearFilters}>Limpiar filtros</button></div></td></tr>}</tbody></table></div><div className="admin-table-footer"><span>Mostrando <strong>{filteredOrders.length}</strong> de <strong>{branchOrders.length}</strong> pedidos de {branch.shortName}</span><span>Información de demostración</span></div></div>
        </section>
        <footer className="admin-page-footer">La Huerta · Gestión local de pedidos <span>Esta vista usa datos de demostración y no se conecta a operaciones reales.</span></footer>
      </main>
    </div>

    {selectedOrder && <OrderDetailsDrawer order={selectedOrder} onClose={() => setSelectedOrderId(null)} onUpdateWeight={updateActualWeight} onChangeStatus={updateOrderStatus} />}
  </div>;
}

