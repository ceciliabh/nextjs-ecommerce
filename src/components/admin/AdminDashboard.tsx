"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Bell, Boxes, CalendarDays, CheckCircle2, ChevronRight, ClipboardList, Clock3, Filter, FileText, LayoutDashboard, Leaf, MapPin, Package, PackageCheck, Search, Store, Tag, Truck, UsersRound } from "lucide-react";
import type { Tenant, TenantId } from "@/src/lib/products";
import { tenants, getTenant } from "@/src/lib/products";
import { createMockOrders, getLocalDateKey, getOrderAmounts, statusLabels, type AdminOrder, type AdminOrderStatus } from "@/src/lib/adminOrders";
import OrderDetailsDrawer from "@/src/components/admin/OrderDetailsDrawer";
import AdminProductsManager from "@/src/components/admin/AdminProductsManager";
import AdminInventoryManager from "@/src/components/admin/AdminInventoryManager";
import { createMockCatalog, type AdminProduct, type StockMovement } from "@/src/lib/adminCatalog";
import AdminPromotionsManager from "@/src/components/admin/AdminPromotionsManager";
import { createMockPromotions, loadPromotions, savePromotions as persistPromotions, type Promotion } from "@/src/lib/promotions";
import { getTenantProducts } from "@/src/lib/products";

const money = (amount: number) => `$${amount.toFixed(2)}`;
const formatDateTime = (value: string) => new Date(value).toLocaleString("es-MX", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
const seedDate = "2026-12-09";

function initialCatalog() { return createMockCatalog(seedDate); }
function initialOrders() {
  const mock = createMockOrders(seedDate);
  return [...mock["sucursal-a"], ...mock["sucursal-b"]];
}

export default function AdminDashboard({ fixedTenant }: { fixedTenant?: Tenant }) {
  const isGeneralAdmin = !fixedTenant;
  const [tenantChoice, setTenantChoice] = useState<TenantId>(fixedTenant?.id ?? "sucursal-a");
  const tenantId = fixedTenant?.id ?? tenantChoice;
  const tenant = fixedTenant ?? getTenant(tenantId)!;
  const [orders, setOrders] = useState<AdminOrder[]>(initialOrders);
  const [today, setToday] = useState(seedDate);
  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | AdminOrderStatus>("all");
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [adminModule, setAdminModule] = useState<"dashboard" | "products" | "inventory" | "promotions">("dashboard");
  const [activeNav, setActiveNav] = useState<"overview" | "orders" | "products" | "inventory" | "promotions">("overview");
  const [catalog, setCatalog] = useState(initialCatalog);
  const [promotions, setPromotionState] = useState<Promotion[]>(createMockPromotions);

  useEffect(() => {
    const currentDate = getLocalDateKey();
    const currentMockOrders = createMockOrders(currentDate);
    // Refresh date-bound mock records after client hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setToday(currentDate);
    // Refresh date-bound mock records after client hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOrders([...currentMockOrders["sucursal-a"], ...currentMockOrders["sucursal-b"]]);
    // Promotions can have browser-local demo edits.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPromotionState(loadPromotions());
  }, []);

  const branchOrders = useMemo(() => orders.filter((order) => order.tenantId === tenantId).sort((a, b) => b.createdAt.localeCompare(a.createdAt)), [orders, tenantId]);
  const branchProducts = useMemo(() => catalog.products.filter((product) => product.tenantId === tenantId), [catalog.products, tenantId]);
  const branchCategories = useMemo(() => catalog.categories.filter((category) => category.tenantId === tenantId), [catalog.categories, tenantId]);
  const tenantInventory = useMemo(() => catalog.inventory.filter((record) => record.tenantId === tenantId), [catalog.inventory, tenantId]);
  const branchMovements = useMemo(() => catalog.movements.filter((movement) => movement.tenantId === tenantId), [catalog.movements, tenantId]);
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

  const branchStoreProducts = useMemo(() => getTenantProducts(tenantId), [tenantId]);

  const savePromotion = (promotion: Promotion) => {
    const next = promotions.some((item) => item.id === promotion.id && item.tenantId === promotion.tenantId)
      ? promotions.map((item) => item.id === promotion.id && item.tenantId === promotion.tenantId ? promotion : item)
      : [...promotions, promotion];
    setPromotionState(next);
    persistPromotions(next);
  };

  const deletePromotion = (promotionId: string) => {
    const next = promotions.filter((promotion) => !(promotion.id === promotionId && promotion.tenantId === tenantId));
    setPromotionState(next);
    persistPromotions(next);
  };

  const saveProduct = (product: AdminProduct) => {
    setCatalog((current) => ({
      ...current,
      products: current.products.some((item) => item.id === product.id && item.tenantId === product.tenantId)
        ? current.products.map((item) => item.id === product.id && item.tenantId === product.tenantId ? product : item)
        : [...current.products, product],
      inventory: current.inventory.some((item) => item.productId === product.id && item.tenantId === product.tenantId)
        ? current.inventory
        : [...current.inventory, { productId: product.id, tenantId: product.tenantId, onHand: 0, reserved: 0, minimumStock: 0 }],
    }));
  };

  const deleteProduct = (productId: string) => {
    setCatalog((current) => ({
      ...current,
      products: current.products.filter((product) => !(product.id === productId && product.tenantId === tenantId)),
      inventory: current.inventory.filter((record) => !(record.productId === productId && record.tenantId === tenantId)),
    }));
  };

  const recordStockMovement = (movement: StockMovement) => {
    setCatalog((current) => {
      const existing = current.inventory.some((record) => record.productId === movement.productId && record.tenantId === movement.tenantId);
      return {
        ...current,
        inventory: existing
          ? current.inventory.map((record) => record.productId === movement.productId && record.tenantId === movement.tenantId ? { ...record, onHand: movement.after } : record)
          : [...current.inventory, { productId: movement.productId, tenantId: movement.tenantId, onHand: movement.after, reserved: 0, minimumStock: 0 }],
        movements: [movement, ...current.movements],
      };
    });
  };

  const navigateTo = (destination: "overview" | "orders" | "products" | "inventory" | "promotions") => {
    setActiveNav(destination);
    if (destination === "products" || destination === "inventory" || destination === "promotions") {
      setAdminModule(destination);
      return;
    }
    setAdminModule("dashboard");
    if (destination === "orders") window.setTimeout(() => document.getElementById("admin-orders")?.scrollIntoView({ behavior: "smooth", block: "start" }), 0);
    if (destination === "overview") window.setTimeout(() => document.getElementById("admin-overview")?.scrollIntoView({ behavior: "smooth", block: "start" }), 0);
  };

  const handleTenantChange = (value: TenantId) => {
    setTenantChoice(value);
    setSelectedOrderId(null);
  };

  const clearFilters = () => { setSearch(""); setDateFilter(""); setStatusFilter("all"); };
  const formattedToday = new Date(`${today}T12:00:00`).toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long" });

  return <div className="admin-app">
    <aside className="admin-sidebar">
      <Link href="/" className="admin-brand"><span className="admin-brand-mark"><Leaf size={21} /></span><span><strong>la huerta</strong><small>ADMINISTRACIÓN</small></span></Link>
      <div className="admin-nav-label">GESTIÓN</div>
      <nav className="admin-nav" aria-label="Navegación administrativa">
        <button type="button" onClick={() => navigateTo("overview")} className={"admin-nav-item " + (activeNav === "overview" ? "is-active" : "")}><LayoutDashboard size={17} /> Resumen</button>
        <button type="button" onClick={() => navigateTo("orders")} className={"admin-nav-item " + (activeNav === "orders" ? "is-active" : "")}><ClipboardList size={17} /> Pedidos <span>{branchOrders.length}</span></button>
        <Link href={isGeneralAdmin ? "/admin/clientes" : "/admin/" + tenant.slug + "/clientes"} className="admin-nav-item"><UsersRound size={17} /> Clientes</Link>
        <button type="button" onClick={() => navigateTo("products")} className={"admin-nav-item " + (activeNav === "products" ? "is-active" : "")}><Package size={17} /> Productos</button>
        <button type="button" onClick={() => navigateTo("inventory")} className={"admin-nav-item " + (activeNav === "inventory" ? "is-active" : "")}><Boxes size={17} /> Inventario</button>
        <button type="button" onClick={() => navigateTo("promotions")} className={"admin-nav-item " + (activeNav === "promotions" ? "is-active" : "")}><Tag size={17} /> Promociones</button>
      </nav>
      <div className="admin-sidebar-bottom">
        <div className="admin-sidebar-branch"><span className="sidebar-branch-icon"><Store size={17} /></span><span><small>SUCURSAL ACTIVA</small><strong>{tenant.shortName}</strong></span></div>
        <Link href={`/tienda/${tenant.slug}`} className="admin-store-link"><MapPin size={15} /> Ver tienda</Link>
        <div className="admin-demo-tag"><span /> Panel de demostración</div>
      </div>
    </aside>

    <div className="admin-main-column">
      <header className="admin-topbar"><div className="admin-breadcrumb"><span>La Huerta</span><ChevronRight size={14} /><strong>Panel administrativo</strong>{!isGeneralAdmin && <><ChevronRight size={14} /><span>{tenant.shortName}</span></>}</div><div className="admin-topbar-actions"><span className="admin-online-pill"><i /> Datos mock</span>{isGeneralAdmin ? <label className="admin-branch-picker"><span>Vista general · sucursal</span><select value={tenantId} onChange={(event) => handleTenantChange(event.target.value as TenantId)} aria-label="Simular sucursal para administrador general">{tenants.map((item) => <option key={item.id} value={item.id}>{item.shortName}</option>)}</select></label> : <span className="admin-fixed-branch"><Store size={15} /> {tenant.name}</span>}<button className="admin-notification-button" type="button" aria-label="Notificaciones mock"><Bell size={17} /><i /></button></div></header>

      <main className="admin-page-content">
        {adminModule === "dashboard" && <>
        <section className="admin-page-heading"><div><span className="admin-eyebrow">{isGeneralAdmin ? "ADMINISTRADOR GENERAL · VISTA SIMULADA" : `PANEL DE ${tenant.shortName.toUpperCase()}`}</span><h1>Resumen de pedidos</h1><p>Hola, equipo de {tenant.shortName}. Aquí está la actividad de tu sucursal.</p></div><div className="admin-current-date"><CalendarDays size={16} /><span>{formattedToday}</span></div></section>

        <section className="admin-metrics-grid" id="admin-overview" aria-label="Indicadores de pedidos">{metrics.map((metric) => <article className="admin-metric-card" key={metric.label}><div className={`admin-metric-icon tone-${metric.tone}`}>{metric.icon}</div><div className="admin-metric-label">{metric.label}</div><div className="admin-metric-value">{metric.value}</div><div className="admin-metric-caption">{metric.caption}</div></article>)}</section>

        <section className="admin-orders-section" id="admin-orders">
          <div className="admin-section-heading"><div><span className="admin-eyebrow">OPERACIÓN DIARIA</span><h2>Pedidos de {tenant.shortName}</h2><p>Consulta los pedidos y actualiza su avance operativo.</p></div><span className="admin-orders-total"><ClipboardList size={15} /> {branchOrders.length} pedidos</span></div>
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
          })}{filteredOrders.length === 0 && <tr><td colSpan={7}><div className="admin-table-empty"><span><Search size={20} /></span><strong>No hay pedidos con esos filtros</strong><small>Modifica la búsqueda o limpia los filtros para ver más pedidos.</small><button type="button" onClick={clearFilters}>Limpiar filtros</button></div></td></tr>}</tbody></table></div><div className="admin-table-footer"><span>Mostrando <strong>{filteredOrders.length}</strong> de <strong>{branchOrders.length}</strong> pedidos de {tenant.shortName}</span><span>Información de demostración</span></div></div>
        </section>
        </>}
        {adminModule === "products" && <AdminProductsManager key={tenantId} tenantId={tenantId} products={branchProducts} categories={branchCategories} inventory={tenantInventory} onSave={saveProduct} onDelete={deleteProduct} />}
        {adminModule === "inventory" && <AdminInventoryManager key={tenantId} tenantId={tenantId} products={branchProducts} inventory={tenantInventory} movements={branchMovements} responsible={isGeneralAdmin ? "Administrador general (demo)" : "Admin " + tenant.shortName} onRecordMovement={recordStockMovement} />}
        {adminModule === "promotions" && <AdminPromotionsManager key={tenantId} tenantId={tenantId} products={branchStoreProducts} categories={tenant.categories} promotions={promotions.filter((promotion) => promotion.tenantId === tenantId)} onSave={savePromotion} onDelete={deletePromotion} />}
        <footer className="admin-page-footer">La Huerta · Administración de {tenant.shortName} <span>Esta vista usa datos de demostración y no se conecta a operaciones reales.</span></footer>
      </main>
    </div>

    {selectedOrder && <OrderDetailsDrawer order={selectedOrder} onClose={() => setSelectedOrderId(null)} onUpdateWeight={updateActualWeight} onChangeStatus={updateOrderStatus} />}
  </div>;
}

