"use client";

import { useMemo, useState, type FormEvent } from "react";
import { ArrowDownToLine, ArrowUpFromLine, Boxes, Clock3, History, Search, SlidersHorizontal, TriangleAlert, X } from "lucide-react";
import type { TenantId } from "@/src/lib/products";
import { allowsDecimalQuantity, getInventoryState, movementTypeLabels, saleUnitLabels, type AdminProduct, type InventoryRecord, type StockMovement, type StockMovementType } from "@/src/lib/adminCatalog";
import ConfirmationDialog from "@/src/components/admin/ConfirmationDialog";

const numberFormat = (amount: number) => amount.toLocaleString("es-MX", { maximumFractionDigits: 2 });
const dateFormat = (value: string) => new Date(value).toLocaleString("es-MX", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

interface Props {
  tenantId: TenantId;
  products: AdminProduct[];
  inventory: InventoryRecord[];
  movements: StockMovement[];
  responsible: string;
  onRecordMovement: (movement: StockMovement) => void;
}

function createMovementId(tenantId: TenantId, productId: string) {
  return `movement-${tenantId}-${productId}-${Date.now()}`;
}

export default function AdminInventoryManager({ tenantId, products, inventory, movements, responsible, onRecordMovement }: Props) {
  const [search, setSearch] = useState("");
  const [stockFilter, setStockFilter] = useState<"all" | "available" | "low" | "out">("all");
  const [movementProductId, setMovementProductId] = useState<string | null>(null);
  const [movementType, setMovementType] = useState<StockMovementType>("entry");
  const [quantity, setQuantity] = useState("");
  const [reason, setReason] = useState("");
  const [formError, setFormError] = useState("");
  const [pendingMovement, setPendingMovement] = useState<StockMovement | null>(null);
  const [historyProductId, setHistoryProductId] = useState<string | null>(null);

  const branchProducts = useMemo(() => products.filter((product) => product.tenantId === tenantId), [products, tenantId]);
  const tenantInventory = inventory.filter((record) => record.tenantId === tenantId);
  const branchMovements = movements.filter((movement) => movement.tenantId === tenantId).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const getRecord = (productId: string) => tenantInventory.find((record) => record.productId === productId) ?? { productId, tenantId, onHand: 0, reserved: 0, minimumStock: 0 };
  const getProduct = (productId: string) => branchProducts.find((product) => product.id === productId);
  const selectedProduct = movementProductId ? getProduct(movementProductId) : undefined;
  const historyProduct = historyProductId ? getProduct(historyProductId) : undefined;
  const matchingProducts = branchProducts.filter((product) => {
    const query = search.trim().toLocaleLowerCase("es-MX");
    const record = getRecord(product.id);
    const stockState = getInventoryState(record).key;
    const matchesQuery = !query || product.name.toLocaleLowerCase("es-MX").includes(query) || product.sku.toLocaleLowerCase("es-MX").includes(query);
    return matchesQuery && (stockFilter === "all" || stockFilter === stockState);
  });
  const lowCount = branchProducts.filter((product) => getInventoryState(getRecord(product.id)).key === "low").length;
  const outCount = branchProducts.filter((product) => getInventoryState(getRecord(product.id)).key === "out").length;

  const openMovement = (product: AdminProduct) => {
    setMovementProductId(product.id);
    setMovementType("entry");
    setQuantity("");
    setReason("");
    setFormError("");
  };
  const closeMovement = () => { setMovementProductId(null); setFormError(""); };

  const submitMovement = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedProduct) return;
    const amount = Number(quantity);
    const record = getRecord(selectedProduct.id);
    if (!Number.isFinite(amount) || (movementType === "adjustment" ? amount < 0 : amount <= 0)) { setFormError(movementType === "adjustment" ? "Ingresa una existencia igual o mayor que cero." : "Ingresa una cantidad mayor que cero."); return; }
    if (!allowsDecimalQuantity(selectedProduct.saleUnit) && !Number.isInteger(amount)) { setFormError("Este producto se controla en cantidades enteras."); return; }
    if (reason.trim().length < 5) { setFormError("Escribe un motivo de al menos 5 caracteres."); return; }
    let after = record.onHand;
    if (movementType === "entry") after += amount;
    if (movementType === "exit") after -= amount;
    if (movementType === "adjustment") after = amount;
    if (after < 0) { setFormError("La salida no puede dejar una existencia negativa."); return; }
    if (after < record.reserved) { setFormError(`La existencia final no puede ser menor que las ${numberFormat(record.reserved)} unidades reservadas.`); return; }
    if (after === record.onHand) { setFormError("El ajuste no cambia la existencia actual."); return; }
    const movement: StockMovement = {
      id: createMovementId(tenantId, selectedProduct.id),
      tenantId,
      productId: selectedProduct.id,
      productName: selectedProduct.name,
      type: movementType,
      quantity: movementType === "adjustment" ? Math.abs(after - record.onHand) : amount,
      before: record.onHand,
      after,
      reason: reason.trim(),
      createdAt: new Date().toISOString(),
      user: responsible,
    };
    const isDestructive = movementType === "exit" || (movementType === "adjustment" && after < record.onHand);
    if (isDestructive) setPendingMovement(movement);
    else {
      onRecordMovement(movement);
      closeMovement();
    }
  };

  const commitMovement = (movement: StockMovement) => {
    onRecordMovement(movement);
    setPendingMovement(null);
    closeMovement();
  };

  return <div className="catalog-module">
    <div className="catalog-module-heading"><div><span className="admin-eyebrow">CONTROL DE EXISTENCIAS · {tenantId === "sucursal-a" ? "SUCURSAL A" : "SUCURSAL B"}</span><h1>Inventario</h1><p>Registra movimientos y revisa las existencias disponibles de la sucursal.</p></div><span className="inventory-head-icon"><Boxes size={21} /></span></div>
    <div className="catalog-summary-cards"><article><span>Productos inventariados</span><strong>{branchProducts.length}</strong><small>Registros en esta sucursal</small></article><article className={lowCount ? "has-warning" : ""}><span>Stock bajo</span><strong>{lowCount}</strong><small>En o debajo del mínimo</small></article><article className={outCount ? "has-danger" : ""}><span>Agotados</span><strong>{outCount}</strong><small>Sin unidades disponibles</small></article></div>
    <section className="catalog-table-card"><div className="catalog-filters"><label className="catalog-search"><Search size={16} /><input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar producto o SKU" aria-label="Buscar en inventario" /></label><label className="catalog-select-filter"><SlidersHorizontal size={15} /><select value={stockFilter} onChange={(event) => setStockFilter(event.target.value as "all" | "available" | "low" | "out")} aria-label="Filtrar por estado del inventario"><option value="all">Todos los estados</option><option value="available">Disponible</option><option value="low">Stock bajo</option><option value="out">Agotado</option></select></label></div>
      <div className="catalog-table-scroll"><table className="catalog-table inventory-table"><thead><tr><th>Producto</th><th>Existencia actual</th><th>Reservada</th><th>Disponible</th><th>Stock mínimo</th><th>Estado</th><th>Acciones</th></tr></thead><tbody>{matchingProducts.map((product) => {
        const record = getRecord(product.id);
        const state = getInventoryState(record);
        return <tr key={product.id}><td><div className="catalog-product-cell"><span className="catalog-product-image" style={{ backgroundImage: `url("${product.image}")` }} /><span><strong>{product.name}</strong><small>{product.sku} · {saleUnitLabels[product.saleUnit]}</small></span></div></td><td>{numberFormat(record.onHand)} {product.saleUnit}</td><td>{numberFormat(record.reserved)} {product.saleUnit}</td><td className="catalog-available-quantity">{numberFormat(state.available)} {product.saleUnit}</td><td>{numberFormat(record.minimumStock)} {product.saleUnit}</td><td><span className={`inventory-status-pill ${state.key}`}>{state.key === "low" && <TriangleAlert size={12} />}{state.label}</span></td><td><div className="inventory-row-actions"><button className="catalog-button catalog-button-light" type="button" onClick={() => openMovement(product)}><ArrowUpFromLine size={14} /><span>Movimiento</span></button><button className="inventory-history-button" type="button" onClick={() => setHistoryProductId(product.id)} aria-label={`Historial de ${product.name}`}><History size={15} /></button></div></td></tr>;
      })}{matchingProducts.length === 0 && <tr><td colSpan={7}><div className="catalog-empty"><Boxes size={22} /><strong>No hay productos para mostrar</strong><span>Ajusta la búsqueda o el filtro de inventario.</span></div></td></tr>}</tbody></table></div>
      <div className="catalog-table-footer"><span>{matchingProducts.length} productos en {tenantId === "sucursal-a" ? "Sucursal A" : "Sucursal B"}</span><span>Existencia disponible = actual − reservada</span></div>
    </section>

    {selectedProduct && <div className="catalog-modal-backdrop" onClick={closeMovement}><section className="movement-editor-modal" role="dialog" aria-modal="true" aria-labelledby="movement-editor-title" onClick={(event) => event.stopPropagation()}>
      <header className="catalog-modal-header"><div><span className="admin-eyebrow">MOVIMIENTO DE INVENTARIO</span><h2 id="movement-editor-title">{selectedProduct.name}</h2><p>Existencia actual: {numberFormat(getRecord(selectedProduct.id).onHand)} {selectedProduct.saleUnit} · Reservada: {numberFormat(getRecord(selectedProduct.id).reserved)} {selectedProduct.saleUnit}</p></div><button type="button" className="icon-button" aria-label="Cerrar" onClick={closeMovement}><X size={18} /></button></header>
      <form className="movement-editor-form" onSubmit={submitMovement}>
        <label className="catalog-field">Tipo de movimiento<select value={movementType} onChange={(event) => { setMovementType(event.target.value as StockMovementType); setQuantity(""); setFormError(""); }}><option value="entry">Entrada de stock</option><option value="exit">Salida de stock</option><option value="adjustment">Ajustar existencia total</option></select></label>
        <label className="catalog-field">{movementType === "adjustment" ? `Nueva existencia total (${selectedProduct.saleUnit})` : `Cantidad (${selectedProduct.saleUnit})`}<input required type="number" min={movementType === "adjustment" ? "0" : "0.01"} step={allowsDecimalQuantity(selectedProduct.saleUnit) ? "0.01" : "1"} value={quantity} onChange={(event) => setQuantity(event.target.value)} placeholder={allowsDecimalQuantity(selectedProduct.saleUnit) ? "0.00" : "0"} /><small>{allowsDecimalQuantity(selectedProduct.saleUnit) ? "Este producto admite cantidades decimales." : "Este producto requiere cantidades enteras."}</small></label>
        <label className="catalog-field">Motivo<textarea required minLength={5} maxLength={180} rows={3} value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Ej. Recepción de proveedor, merma, conteo físico" /></label>
        <div className="movement-responsible"><span>Usuario responsable</span><strong>{responsible}</strong></div>
        {formError && <p className="catalog-form-error">{formError}</p>}
        <div className="product-editor-actions"><button type="button" className="catalog-button catalog-button-light" onClick={closeMovement}>Cancelar</button><button type="submit" className="catalog-button catalog-button-primary">{movementType === "entry" ? <ArrowDownToLine size={15} /> : <ArrowUpFromLine size={15} />} Registrar movimiento</button></div>
      </form>
    </section></div>}

    {historyProductId && <MovementHistoryDialog productName={historyProduct?.name ?? "Producto eliminado"} productId={historyProductId} movements={branchMovements.filter((movement) => movement.productId === historyProductId)} onClose={() => setHistoryProductId(null)} />}

    {pendingMovement && <ConfirmationDialog title={pendingMovement.type === "exit" ? "Confirmar salida de stock" : "Confirmar reducción de inventario"} description={`${pendingMovement.type === "exit" ? `Se retirarán ${numberFormat(pendingMovement.quantity)} unidades de` : `La existencia de`} ${pendingMovement.productName}. El registro quedará guardado en el historial de ${tenantId === "sucursal-a" ? "Sucursal A" : "Sucursal B"}.`} confirmLabel={pendingMovement.type === "exit" ? "Confirmar salida" : "Confirmar ajuste"} destructive onCancel={() => setPendingMovement(null)} onConfirm={() => commitMovement(pendingMovement)} />}
  </div>;
}

function MovementHistoryDialog({ productName, productId, movements, onClose }: { productName: string; productId: string; movements: StockMovement[]; onClose: () => void }) {
  return <div className="catalog-modal-backdrop" onClick={onClose}><section className="movement-history-modal" role="dialog" aria-modal="true" aria-labelledby="movement-history-title" onClick={(event) => event.stopPropagation()}>
    <header className="catalog-modal-header"><div><span className="admin-eyebrow">HISTORIAL DE MOVIMIENTOS</span><h2 id="movement-history-title">{productName}</h2><p>Registro mock para el producto {productId}.</p></div><button type="button" className="icon-button" aria-label="Cerrar historial" onClick={onClose}><X size={18} /></button></header>
    <div className="movement-history-list">{movements.length ? movements.map((movement) => <article className="movement-history-row" key={movement.id}><span className={`movement-type-icon ${movement.type}`}>{movement.type === "entry" ? <ArrowDownToLine size={15} /> : movement.type === "exit" ? <ArrowUpFromLine size={15} /> : <SlidersHorizontal size={15} />}</span><div className="movement-history-copy"><div><strong>{movementTypeLabels[movement.type]}</strong><span>{numberFormat(movement.quantity)} unidades</span></div><p>{movement.reason}</p><small><Clock3 size={12} /> {dateFormat(movement.createdAt)} · {movement.user}</small></div><span className="movement-history-balance">{numberFormat(movement.before)} → {numberFormat(movement.after)}</span></article>) : <div className="catalog-empty"><History size={22} /><strong>Sin movimientos registrados</strong><span>Los próximos cambios aparecerán aquí.</span></div>}</div>
  </section></div>;
}
