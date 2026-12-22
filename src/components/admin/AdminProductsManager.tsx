"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Check, ChevronLeft, ChevronRight, CirclePlus, Edit3, ImagePlus, Package, Search, Trash2, X } from "lucide-react";
import type { TenantId } from "@/src/lib/products";
import { allowsDecimalQuantity, adminProductStatusLabels, saleUnitLabels, type AdminCategory, type AdminProduct, type AdminProductStatus, type AdminSaleUnit, type InventoryRecord } from "@/src/lib/adminCatalog";
import ConfirmationDialog from "@/src/components/admin/ConfirmationDialog";

const PAGE_SIZE = 6;
const formatPrice = (price: number) => `$${price.toFixed(2)}`;
type ProductDraft = { name: string; description: string; sku: string; categoryId: string; image: string; unit: AdminSaleUnit; price: string; purchaseCost: string; minimumSale: string; increment: string; status: AdminProductStatus };
const emptyDraft = (categoryId = ""): ProductDraft => ({ name: "", description: "", sku: "", categoryId, image: "", unit: "piece", price: "", purchaseCost: "", minimumSale: "1", increment: "1", status: "active" });

interface Props {
  tenantId: TenantId;
  products: AdminProduct[];
  categories: AdminCategory[];
  inventory: InventoryRecord[];
  onSave: (product: AdminProduct) => void;
  onDelete: (productId: string) => void;
}

export default function AdminProductsManager({ tenantId, products, categories, inventory, onSave, onDelete }: Props) {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<"all" | AdminProductStatus>("all");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<AdminProduct | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [draft, setDraft] = useState<ProductDraft>(emptyDraft(categories[0]?.id));
  const [formError, setFormError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<AdminProduct | null>(null);

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("es-MX");
    return products.filter((product) => {
      const matchesSearch = !query || product.name.toLocaleLowerCase("es-MX").includes(query) || product.sku.toLocaleLowerCase("es-MX").includes(query);
      const matchesCategory = categoryFilter === "all" || product.categoryId === categoryFilter;
      const matchesStatus = statusFilter === "all" || product.status === statusFilter;
      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [products, search, categoryFilter, statusFilter]);
  const pageCount = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const visibleProducts = filteredProducts.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const activeCount = products.filter((product) => product.status === "active").length;

  useEffect(() => { if (page > pageCount) setPage(pageCount); }, [page, pageCount]);

  const updateDraft = (field: keyof ProductDraft, value: string) => setDraft((current) => ({ ...current, [field]: value }));
  const beginCreate = () => { setEditing(null); setDraft(emptyDraft(categories[0]?.id)); setFormError(""); setEditorOpen(true); };
  const beginEdit = (product: AdminProduct) => {
    setEditing(product);
    setDraft({ name: product.name, description: product.description, sku: product.sku, categoryId: product.categoryId, image: product.image, unit: product.saleUnit, price: String(product.price), purchaseCost: String(product.purchaseCost), minimumSale: String(product.minimumSale), increment: String(product.increment), status: product.status });
    setFormError("");
    setEditorOpen(true);
  };

  const saveDraft = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const price = Number(draft.price);
    const purchaseCost = Number(draft.purchaseCost);
    const minimumSale = Number(draft.minimumSale);
    const increment = Number(draft.increment);
    const decimal = allowsDecimalQuantity(draft.unit);
    const sku = draft.sku.trim().toUpperCase();
    if (!draft.name.trim() || !draft.description.trim() || !sku || !draft.categoryId || !draft.image.trim()) { setFormError("Completa los campos obligatorios del producto."); return; }
    if (products.some((product) => product.sku.toLocaleLowerCase("es-MX") === sku.toLocaleLowerCase("es-MX") && product.id !== editing?.id)) { setFormError("Ese SKU ya existe en esta sucursal."); return; }
    if (!Number.isFinite(price) || price <= 0 || !Number.isFinite(purchaseCost) || purchaseCost < 0) { setFormError("El precio debe ser mayor que cero y el costo no puede ser negativo."); return; }
    if (!Number.isFinite(minimumSale) || minimumSale <= 0 || !Number.isFinite(increment) || increment <= 0) { setFormError("La cantidad mínima y el incremento deben ser mayores que cero."); return; }
    if (!decimal && (!Number.isInteger(minimumSale) || !Number.isInteger(increment))) { setFormError("Esta unidad requiere cantidades enteras para mínimo e incremento."); return; }
    try { new URL(draft.image.trim()); } catch { setFormError("Ingresa una URL válida para la imagen."); return; }
    onSave({ id: editing?.id ?? `product-${tenantId}-${Date.now()}`, tenantId, name: draft.name.trim(), description: draft.description.trim(), sku, categoryId: draft.categoryId, category: categories.find((item) => item.id === draft.categoryId)?.id.replace(/^[ab]-/, "") ?? editing?.category ?? "", image: draft.image.trim(), unit: draft.unit, saleUnit: draft.unit, price, purchaseCost, minimumSale, increment, status: draft.status, badge: editing?.badge, previousPrice: editing?.previousPrice, legacyAdminPrice: editing?.legacyAdminPrice, legacyProductId: editing?.legacyProductId });
    setEditing(null);
    setEditorOpen(false);
  };

  const categoryName = (categoryId: string) => categories.find((category) => category.id === categoryId)?.name ?? "Sin categoría";
  const inventoryFor = (productId: string) => inventory.find((record) => record.tenantId === tenantId && record.productId === productId);

  return <div className="catalog-module">
    <div className="catalog-module-heading"><div><span className="admin-eyebrow">CATÁLOGO DE {tenantId === "sucursal-a" ? "SUCURSAL A" : "SUCURSAL B"}</span><h1>Productos</h1><p>Administra la información, los precios y la disponibilidad de este catálogo.</p></div><button type="button" className="catalog-button catalog-button-primary" onClick={beginCreate}><CirclePlus size={16} /> Nuevo producto</button></div>
    <div className="catalog-summary-cards"><article><span>Productos registrados</span><strong>{products.length}</strong><small>En esta sucursal</small></article><article><span>Productos activos</span><strong>{activeCount}</strong><small>Visibles para venta</small></article><article><span>Categorías</span><strong>{categories.length}</strong><small>Disponibles aquí</small></article></div>
    <section className="catalog-table-card"><div className="catalog-filters"><label className="catalog-search"><Search size={16} /><input type="search" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Buscar por nombre o SKU" aria-label="Buscar productos" /></label><label className="catalog-select-filter"><span className="sr-only">Categoría</span><select value={categoryFilter} onChange={(event) => { setCategoryFilter(event.target.value); setPage(1); }} aria-label="Filtrar por categoría"><option value="all">Todas las categorías</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label><label className="catalog-select-filter"><span className="sr-only">Estado</span><select value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value as "all" | AdminProductStatus); setPage(1); }} aria-label="Filtrar productos por estado"><option value="all">Todos los estados</option><option value="active">Activos</option><option value="inactive">Inactivos</option></select></label></div>
      <div className="catalog-table-scroll"><table className="catalog-table"><thead><tr><th>Producto</th><th>Categoría</th><th>Precio</th><th>Unidad</th><th>Existencia disponible</th><th>Estado</th><th><span className="sr-only">Acciones</span></th></tr></thead><tbody>{visibleProducts.map((product) => {
        const record = inventoryFor(product.id);
        const available = Math.max(0, (record?.onHand ?? 0) - (record?.reserved ?? 0));
        return <tr key={product.id}><td><div className="catalog-product-cell"><span className="catalog-product-image" style={{ backgroundImage: `url("${product.image}")` }} /><span><strong>{product.name}</strong><small>SKU {product.sku}</small></span></div></td><td>{categoryName(product.categoryId)}</td><td className="catalog-price">{formatPrice(product.price)}</td><td>{saleUnitLabels[product.saleUnit]}</td><td>{available.toLocaleString("es-MX")} {product.unit}</td><td><span className={`catalog-status-pill ${product.status}`}>{adminProductStatusLabels[product.status]}</span></td><td><div className="catalog-row-actions"><button type="button" onClick={() => beginEdit(product)} aria-label={`Editar ${product.name}`}><Edit3 size={15} /></button><button className="is-danger" type="button" onClick={() => setDeleteTarget(product)} aria-label={`Eliminar ${product.name}`}><Trash2 size={15} /></button></div></td></tr>;
      })}{visibleProducts.length === 0 && <tr><td colSpan={7}><div className="catalog-empty"><Package size={22} /><strong>No hay productos para mostrar</strong><span>Ajusta los filtros o agrega un producto a esta sucursal.</span></div></td></tr>}</tbody></table></div>
      <div className="catalog-table-footer"><span>{filteredProducts.length} productos encontrados</span><div className="catalog-pagination"><span>Página {page} de {pageCount}</span><button type="button" disabled={page <= 1} onClick={() => setPage((current) => current - 1)} aria-label="Página anterior"><ChevronLeft size={16} /></button><button type="button" disabled={page >= pageCount} onClick={() => setPage((current) => current + 1)} aria-label="Página siguiente"><ChevronRight size={16} /></button></div></div>
    </section>

    {editorOpen && <div className="catalog-modal-backdrop" onClick={() => setEditorOpen(false)}><section className="product-editor-modal" role="dialog" aria-modal="true" aria-labelledby="product-editor-title" onClick={(event) => event.stopPropagation()}>
      <header className="catalog-modal-header"><div><span className="admin-eyebrow">CATÁLOGO DE SUCURSAL</span><h2 id="product-editor-title">{editing ? "Editar producto" : "Nuevo producto"}</h2><p>Los cambios se aplican únicamente a este catálogo mock.</p></div><button type="button" className="icon-button" onClick={() => setEditorOpen(false)} aria-label="Cerrar formulario"><X size={18} /></button></header>
      <form className="product-editor-form" onSubmit={saveDraft}>
        <div className="product-editor-grid">
          <label className="catalog-field catalog-field-full">Nombre<input required maxLength={100} value={draft.name} onChange={(event) => updateDraft("name", event.target.value)} placeholder="Ej. Jitomate saladet" /></label>
          <label className="catalog-field catalog-field-full">Descripción<textarea required maxLength={300} rows={2} value={draft.description} onChange={(event) => updateDraft("description", event.target.value)} placeholder="Descripción para el catálogo" /></label>
          <label className="catalog-field">SKU<input required maxLength={30} value={draft.sku} onChange={(event) => updateDraft("sku", event.target.value)} placeholder="A-FRU-008" /></label>
          <label className="catalog-field">Categoría<select required value={draft.categoryId} onChange={(event) => updateDraft("categoryId", event.target.value)}>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
          <label className="catalog-field catalog-field-full">URL de imagen<input required type="url" value={draft.image} onChange={(event) => updateDraft("image", event.target.value)} placeholder="https://..." /></label>
          <label className="catalog-field">Unidad de venta<select value={draft.unit} onChange={(event) => { const unit = event.target.value as AdminSaleUnit; updateDraft("unit", unit); if (!allowsDecimalQuantity(unit)) { updateDraft("minimumSale", String(Math.max(1, Math.ceil(Number(draft.minimumSale) || 1)))); updateDraft("increment", String(Math.max(1, Math.ceil(Number(draft.increment) || 1)))); } }}>{Object.entries(saleUnitLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
          <label className="catalog-field">Precio de venta<input required type="number" min="0.01" step="0.01" value={draft.price} onChange={(event) => updateDraft("price", event.target.value)} /></label>
          <label className="catalog-field">Costo de compra <span>Solo administración</span><input required type="number" min="0" step="0.01" value={draft.purchaseCost} onChange={(event) => updateDraft("purchaseCost", event.target.value)} /></label>
          <label className="catalog-field">Cantidad mínima<input required type="number" min="0.01" step={allowsDecimalQuantity(draft.unit) ? "0.01" : "1"} value={draft.minimumSale} onChange={(event) => updateDraft("minimumSale", event.target.value)} /><small>{allowsDecimalQuantity(draft.unit) ? "Acepta cantidades decimales." : "Debe ser una cantidad entera."}</small></label>
          <label className="catalog-field">Incremento permitido<input required type="number" min="0.01" step={allowsDecimalQuantity(draft.unit) ? "0.01" : "1"} value={draft.increment} onChange={(event) => updateDraft("increment", event.target.value)} /><small>Ej. 0.25 kg o 1 pieza.</small></label>
          <label className="catalog-field catalog-field-full">Estado<select value={draft.status} onChange={(event) => updateDraft("status", event.target.value as AdminProductStatus)}><option value="active">Activo</option><option value="inactive">Inactivo</option></select></label>
        </div>
        {formError && <p className="catalog-form-error">{formError}</p>}
        <div className="product-editor-actions"><button type="button" className="catalog-button catalog-button-light" onClick={() => setEditorOpen(false)}>Cancelar</button><button type="submit" className="catalog-button catalog-button-primary"><Check size={15} /> Guardar producto</button></div>
      </form>
    </section></div>}

    {deleteTarget && <ConfirmationDialog title="Eliminar producto" description={`Se eliminará “${deleteTarget.name}” y su registro de inventario de esta sucursal. El historial de movimientos se conservará.`} confirmLabel="Eliminar producto" destructive onCancel={() => setDeleteTarget(null)} onConfirm={() => { onDelete(deleteTarget.id); setDeleteTarget(null); }} />}
  </div>;
}

