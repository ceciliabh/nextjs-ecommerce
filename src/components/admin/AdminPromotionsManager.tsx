"use client";

import { useState, type FormEvent } from "react";
import { CirclePlus, Eye, Pause, Play, Search, Tag, Trash2, X } from "lucide-react";
import type { BranchId, Product, StoreCategory } from "@/src/lib/products";
import {
  getPromotionParticipants,
  getPromotionStatus,
  promotionStatusLabels,
  promotionTypeLabels,
  type Promotion,
  type PromotionStatus,
  type PromotionType,
} from "@/src/lib/promotions";
import ConfirmationDialog from "@/src/components/admin/ConfirmationDialog";
import PromotionAudiencePicker from "@/src/components/admin/PromotionAudiencePicker";
import PromotionRuleFields from "@/src/components/admin/PromotionRuleFields";

interface Props {
  branchId: BranchId;
  products: Product[];
  categories: StoreCategory[];
  promotions: Promotion[];
  onSave: (promotion: Promotion) => void;
  onDelete: (promotionId: string) => void;
}

interface PromotionDraft {
  name: string;
  description: string;
  image: string;
  type: PromotionType;
  value: string;
  productIds: string[];
  categoryIds: string[];
  startsAt: string;
  endsAt: string;
  minimumPurchase: string;
  usageLimit: string;
  usagePerCustomer: string;
  accumulable: boolean;
  status: PromotionStatus;
  minimumQuantity: string;
  couponCode: string;
}

const emptyDraft = (): PromotionDraft => ({
  name: "",
  description: "",
  image: "",
  type: "percentage",
  value: "",
  productIds: [],
  categoryIds: [],
  startsAt: "",
  endsAt: "",
  minimumPurchase: "0",
  usageLimit: "",
  usagePerCustomer: "",
  accumulable: false,
  status: "draft",
  minimumQuantity: "2",
  couponCode: "",
});

const money = (value: number) => "$" + value.toFixed(2);
const dateTime = (value: string) => new Date(value).toLocaleString("es-MX", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
const toLocalInput = (value: string) => {
  if (!value) return "";
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

export default function AdminPromotionsManager({ branchId, products, categories, promotions, onSave, onDelete }: Props) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | PromotionStatus>("all");
  const [typeFilter, setTypeFilter] = useState<"all" | PromotionType>("all");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Promotion | null>(null);
  const [draft, setDraft] = useState<PromotionDraft>(emptyDraft());
  const [formError, setFormError] = useState("");
  const [detail, setDetail] = useState<Promotion | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Promotion | null>(null);

  const branchPromotions = promotions.filter((item) => item.branchId === branchId);
  const now = new Date();
  const query = search.trim().toLocaleLowerCase("es-MX");
  const list = branchPromotions.filter((promotion) => {
    const status = getPromotionStatus(promotion, now);
    const participants = getPromotionParticipants(promotion, products, categories).join(" ").toLocaleLowerCase("es-MX");
    const matchesSearch = !query || promotion.name.toLocaleLowerCase("es-MX").includes(query) || participants.includes(query);
    return matchesSearch && (statusFilter === "all" || status === statusFilter) && (typeFilter === "all" || promotion.type === typeFilter);
  }).sort((a, b) => b.startsAt.localeCompare(a.startsAt));
  const statusCounts = {
    active: branchPromotions.filter((item) => getPromotionStatus(item, now) === "active").length,
    scheduled: branchPromotions.filter((item) => getPromotionStatus(item, now) === "scheduled").length,
    paused: branchPromotions.filter((item) => getPromotionStatus(item, now) === "paused").length,
  };

  const updateDraft = <K extends keyof PromotionDraft>(field: K, value: PromotionDraft[K]) => setDraft((current) => ({ ...current, [field]: value }));

  const openCreate = () => {
    setEditing(null);
    setDraft({ ...emptyDraft(), startsAt: toLocalInput(new Date().toISOString()), endsAt: toLocalInput(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()) });
    setFormError("");
    setFormOpen(true);
  };

  const openEdit = (promotion: Promotion) => {
    setEditing(promotion);
    setDraft({
      name: promotion.name,
      description: promotion.description,
      image: promotion.image,
      type: promotion.type,
      value: promotion.value ? String(promotion.value) : "",
      productIds: [...promotion.productIds],
      categoryIds: [...promotion.categoryIds],
      startsAt: toLocalInput(promotion.startsAt),
      endsAt: toLocalInput(promotion.endsAt),
      minimumPurchase: String(promotion.minimumPurchase),
      usageLimit: promotion.usageLimit === null ? "" : String(promotion.usageLimit),
      usagePerCustomer: promotion.usagePerCustomer === null ? "" : String(promotion.usagePerCustomer),
      accumulable: promotion.accumulable,
      status: promotion.status,
      minimumQuantity: String(promotion.minimumQuantity ?? 2),
      couponCode: promotion.couponCode ?? "",
    });
    setFormError("");
    setFormOpen(true);
  };

  const saveDraft = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const start = new Date(draft.startsAt);
    const end = new Date(draft.endsAt);
    const value = draft.type === "two_for_one" ? 0 : Number(draft.value);
    const minimumPurchase = Number(draft.minimumPurchase || 0);
    const usageLimit = draft.usageLimit.trim() ? Number(draft.usageLimit) : null;
    const usagePerCustomer = draft.usagePerCustomer.trim() ? Number(draft.usagePerCustomer) : null;
    const minimumQuantity = ["two_for_one", "volume", "bundle"].includes(draft.type) ? Number(draft.minimumQuantity) : undefined;
    const couponCode = draft.type === "coupon" ? draft.couponCode.trim().toUpperCase() : undefined;

    if (!draft.name.trim() || !draft.description.trim()) { setFormError("Escribe el nombre y la descripción de la promoción."); return; }
    if (!Number.isFinite(start.getTime()) || !Number.isFinite(end.getTime()) || end <= start) { setFormError("La fecha final debe ser posterior a la fecha de inicio."); return; }
    if (!draft.productIds.length && !draft.categoryIds.length) { setFormError("Selecciona al menos un producto o una categoría participante."); return; }
    if (draft.image.trim()) {
      try { const url = new URL(draft.image.trim()); if (!["http:", "https:"].includes(url.protocol)) throw new Error(); }
      catch { setFormError("Ingresa una URL válida para la imagen o el banner."); return; }
    }
    if (["percentage", "volume", "coupon"].includes(draft.type) && (!Number.isFinite(value) || value <= 0 || value > 100)) { setFormError("El porcentaje debe ser mayor que cero y no superar 100."); return; }
    if (["fixed", "special_price", "bundle"].includes(draft.type) && (!Number.isFinite(value) || value <= 0)) { setFormError("Ingresa un valor mayor que cero para esta promoción."); return; }
    if (["two_for_one", "volume", "bundle"].includes(draft.type) && (!Number.isInteger(minimumQuantity) || (minimumQuantity ?? 0) < 2)) { setFormError("La cantidad mínima debe ser un número entero de al menos 2."); return; }    if (draft.type === "special_price") {
      const eligibleProducts = products.filter((product) => draft.productIds.includes(product.id) || draft.categoryIds.includes(product.category));
      if (!eligibleProducts.some((product) => value < product.price)) { setFormError("El precio especial debe ser menor que el precio regular de algún producto participante."); return; }
    }
    if (!Number.isFinite(minimumPurchase) || minimumPurchase < 0) { setFormError("La compra mínima no puede ser negativa."); return; }
    if (usageLimit !== null && (!Number.isInteger(usageLimit) || usageLimit < 1)) { setFormError("El límite de usos debe ser un entero mayor que cero."); return; }
    if (usagePerCustomer !== null && (!Number.isInteger(usagePerCustomer) || usagePerCustomer < 1)) { setFormError("El límite por cliente debe ser un entero mayor que cero."); return; }
    if (usageLimit !== null && usagePerCustomer !== null && usagePerCustomer > usageLimit) { setFormError("El límite por cliente no puede superar el límite total de usos."); return; }
    if (draft.type === "coupon" && !/^[A-Z0-9-]{4,24}$/.test(couponCode ?? "")) { setFormError("El código debe tener de 4 a 24 caracteres: letras, números o guiones."); return; }
    if (draft.type === "bundle" && draft.productIds.length < 2) { setFormError("Selecciona al menos dos productos para formar el combo."); return; }
    if (draft.type === "bundle") {
      const selectedRegularTotal = products.filter((product) => draft.productIds.includes(product.id)).reduce((sum, product) => sum + product.price, 0);
      if (value >= selectedRegularTotal) { setFormError("El precio del combo debe ser menor que el precio regular de sus productos."); return; }
    }
    if (draft.type === "two_for_one" && draft.productIds.length === 0) { setFormError("Selecciona el producto que participa en el 2x1."); return; }
    if (draft.type === "coupon" && branchPromotions.some((item) => item.id !== editing?.id && item.type === "coupon" && item.couponCode?.toUpperCase() === couponCode)) { setFormError("Ese código ya se usa en otra promoción de esta sucursal."); return; }

    onSave({
      id: editing?.id ?? "promo-" + branchId + "-" + Date.now(),
      branchId,
      name: draft.name.trim(),
      description: draft.description.trim(),
      image: draft.image.trim(),
      type: draft.type,
      value,
      productIds: draft.productIds,
      categoryIds: draft.categoryIds,
      startsAt: start.toISOString(),
      endsAt: end.toISOString(),
      minimumPurchase,
      usageLimit,
      usagePerCustomer,
      accumulable: draft.accumulable,
      status: draft.status,
      uses: editing?.uses ?? 0,
      ...(minimumQuantity === undefined ? {} : { minimumQuantity }),
      ...(couponCode ? { couponCode } : {}),
    });
    setFormOpen(false);
    setEditing(null);
  };

  const toggleStatus = (promotion: Promotion) => {
    const status = getPromotionStatus(promotion, new Date());
    if (promotion.status === "active" || promotion.status === "scheduled") onSave({ ...promotion, status: "paused" });
    else if (status !== "finished") onSave({ ...promotion, status: "active" });
  };

  return <div className="promo-module">
    <div className="catalog-module-heading"><div><span className="admin-eyebrow">PROMOCIONES · {branchId === "sucursal-a" ? "SUCURSAL A" : "SUCURSAL B"}</span><h1>Promociones</h1><p>Crea ofertas para los productos de esta sucursal y revisa su vigencia.</p></div><button type="button" className="catalog-button catalog-button-primary" onClick={openCreate}><CirclePlus size={16} /> Nueva promoción</button></div>
    <div className="promo-summary-cards"><article><span>Promociones activas</span><strong>{statusCounts.active}</strong></article><article><span>Programadas</span><strong>{statusCounts.scheduled}</strong></article><article><span>Pausadas</span><strong>{statusCounts.paused}</strong></article></div>
    <section className="catalog-table-card">
      <div className="catalog-filters"><label className="catalog-search"><Search size={16} /><input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar promoción o participante" aria-label="Buscar promociones" /></label><label className="catalog-select-filter"><span className="sr-only">Estado</span><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as "all" | PromotionStatus)} aria-label="Filtrar por estado"><option value="all">Todos los estados</option>{Object.entries(promotionStatusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label><label className="catalog-select-filter"><span className="sr-only">Tipo</span><select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value as "all" | PromotionType)} aria-label="Filtrar por tipo de promoción"><option value="all">Todos los tipos</option>{Object.entries(promotionTypeLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label></div>
      <div className="catalog-table-scroll"><table className="catalog-table promo-table"><thead><tr><th>Promoción</th><th>Tipo</th><th>Participantes</th><th>Vigencia</th><th>Usos</th><th>Estado</th><th>Acciones</th></tr></thead><tbody>{list.map((promotion) => {
        const status = getPromotionStatus(promotion, now);
        const participants = getPromotionParticipants(promotion, products, categories);
        return <tr key={promotion.id}><td><div className="promo-name-cell">{promotion.image ? <span className="promo-thumb" style={{ backgroundImage: "url(\"" + promotion.image + "\")" }} /> : <span className="promo-thumb promo-thumb-empty"><Tag size={15} /></span>}<span><strong>{promotion.name}</strong><small>{promotion.description}</small></span></div></td><td><span className="promo-type-label">{promotionTypeLabels[promotion.type]}</span>{["percentage", "fixed", "special_price", "volume", "coupon", "bundle"].includes(promotion.type) && <small className="promo-value-caption">{promotion.type === "percentage" || promotion.type === "volume" || promotion.type === "coupon" ? promotion.value + "%" : money(promotion.value)}</small>}</td><td><span className="promo-participant-copy">{participants.length ? participants.slice(0, 2).join(", ") : "Sin participantes"}{participants.length > 2 ? " +" + (participants.length - 2) : ""}</span></td><td><span className="promo-date-cell">{dateTime(promotion.startsAt)}</span><small className="promo-date-end">hasta {dateTime(promotion.endsAt)}</small></td><td><span className="promo-uses">{promotion.uses}{promotion.usageLimit === null ? "" : " / " + promotion.usageLimit}</span></td><td><span className={"promo-status-pill " + status}>{promotionStatusLabels[status]}</span></td><td><div className="catalog-row-actions promo-actions"><button type="button" onClick={() => setDetail(promotion)} aria-label={"Consultar " + promotion.name}><Eye size={15} /></button><button type="button" onClick={() => openEdit(promotion)} aria-label={"Editar " + promotion.name}><Tag size={14} /></button><button type="button" disabled={status === "finished"} onClick={() => toggleStatus(promotion)} aria-label={(promotion.status === "active" || promotion.status === "scheduled" ? "Pausar " : "Activar ") + promotion.name}>{promotion.status === "active" || promotion.status === "scheduled" ? <Pause size={14} /> : <Play size={14} />}</button><button className="is-danger" type="button" onClick={() => setDeleteTarget(promotion)} aria-label={"Eliminar " + promotion.name}><Trash2 size={14} /></button></div></td></tr>;
      })}{list.length === 0 && <tr><td colSpan={7}><div className="catalog-empty"><Tag size={22} /><strong>No hay promociones con esos filtros</strong><span>Cambia los filtros o crea una promoción para esta sucursal.</span></div></td></tr>}</tbody></table></div>
      <div className="catalog-table-footer"><span>{list.length} de {branchPromotions.length} promociones</span><span>Los datos se mantienen separados por sucursal.</span></div>
    </section>

    {formOpen && <div className="catalog-modal-backdrop" onClick={() => setFormOpen(false)}><section className="promo-editor-modal" role="dialog" aria-modal="true" aria-labelledby="promo-editor-title" onClick={(event) => event.stopPropagation()}>
      <header className="catalog-modal-header"><div><span className="admin-eyebrow">PROMOCIÓN DE {branchId === "sucursal-a" ? "SUCURSAL A" : "SUCURSAL B"}</span><h2 id="promo-editor-title">{editing ? "Editar promoción" : "Crear promoción"}</h2><p>Configura participantes, vigencia y reglas de descuento.</p></div><button type="button" className="icon-button" onClick={() => setFormOpen(false)} aria-label="Cerrar formulario"><X size={18} /></button></header>
      <form className="promo-form" onSubmit={saveDraft}>
        <div className="promo-form-grid">
          <label className="catalog-field promo-full">Nombre<input required maxLength={90} value={draft.name} onChange={(event) => updateDraft("name", event.target.value)} placeholder="Ej. Frescura de temporada" /></label>
          <label className="catalog-field promo-full">Descripción<textarea required maxLength={250} rows={2} value={draft.description} onChange={(event) => updateDraft("description", event.target.value)} placeholder="Describe brevemente el beneficio" /></label>
          <label className="catalog-field promo-full">URL de imagen o banner <span>Opcional</span><input type="url" value={draft.image} onChange={(event) => updateDraft("image", event.target.value)} placeholder="https://..." /></label>
          <label className="catalog-field promo-full">Tipo de promoción<select value={draft.type} onChange={(event) => { const type = event.target.value as PromotionType; updateDraft("type", type); updateDraft("value", type === "two_for_one" ? "0" : ""); }}><option value="percentage">Porcentaje de descuento</option><option value="fixed">Descuento de cantidad fija</option><option value="special_price">Precio especial</option><option value="two_for_one">2x1</option><option value="bundle">Combo</option><option value="volume">Descuento por volumen</option><option value="coupon">Cupón promocional</option></select></label>
          <div className="promo-full"><PromotionRuleFields type={draft.type} value={draft.value} minimumQuantity={draft.minimumQuantity} couponCode={draft.couponCode} onValueChange={(value) => updateDraft("value", value)} onMinimumQuantityChange={(value) => updateDraft("minimumQuantity", value)} onCouponCodeChange={(value) => updateDraft("couponCode", value)} /></div>
          <div className="promo-full"><PromotionAudiencePicker products={products} categories={categories} productIds={draft.productIds} categoryIds={draft.categoryIds} onProductsChange={(ids) => updateDraft("productIds", ids)} onCategoriesChange={(ids) => updateDraft("categoryIds", ids)} /></div>
          <label className="catalog-field">Inicio<input required type="datetime-local" value={draft.startsAt} onChange={(event) => updateDraft("startsAt", event.target.value)} /></label>
          <label className="catalog-field">Finalización<input required type="datetime-local" value={draft.endsAt} onChange={(event) => updateDraft("endsAt", event.target.value)} /></label>
          <label className="catalog-field">Compra mínima<input required type="number" min="0" step="0.01" value={draft.minimumPurchase} onChange={(event) => updateDraft("minimumPurchase", event.target.value)} /></label>
          <label className="catalog-field">Límite total de usos<input type="number" min="1" step="1" value={draft.usageLimit} onChange={(event) => updateDraft("usageLimit", event.target.value)} placeholder="Sin límite" /></label>
          <label className="catalog-field">Usos por cliente<input type="number" min="1" step="1" value={draft.usagePerCustomer} onChange={(event) => updateDraft("usagePerCustomer", event.target.value)} placeholder="Sin límite" /></label>
          <label className="catalog-field">Estado<select value={draft.status} onChange={(event) => updateDraft("status", event.target.value as PromotionStatus)}><option value="draft">Borrador</option><option value="scheduled">Programada</option><option value="active">Activa</option><option value="paused">Pausada</option></select></label>
          <label className="promo-accumulation"><input type="checkbox" checked={draft.accumulable} onChange={(event) => updateDraft("accumulable", event.target.checked)} /><span><strong>Acumulable con otras promociones</strong><small>Si no se activa, el cálculo elegirá solo la oferta más conveniente.</small></span></label>
        </div>
        {formError && <p className="catalog-form-error">{formError}</p>}
        <div className="product-editor-actions"><button type="button" className="catalog-button catalog-button-light" onClick={() => setFormOpen(false)}>Cancelar</button><button type="submit" className="catalog-button catalog-button-primary"><Tag size={15} /> Guardar promoción</button></div>
      </form>
    </section></div>}

    {detail && <div className="catalog-modal-backdrop" onClick={() => setDetail(null)}><section className="promo-detail-modal" role="dialog" aria-modal="true" aria-labelledby="promo-detail-title" onClick={(event) => event.stopPropagation()}>
      <header className="catalog-modal-header"><div><span className="admin-eyebrow">CONSULTA DE PROMOCIÓN</span><h2 id="promo-detail-title">{detail.name}</h2><p>{detail.description}</p></div><button type="button" className="icon-button" onClick={() => setDetail(null)} aria-label="Cerrar detalle"><X size={18} /></button></header>
      <div className="promo-detail-body">{detail.image && <div className="promo-detail-banner" style={{ backgroundImage: "url(\"" + detail.image + "\")" }} />}<div className="promo-detail-grid"><span>Tipo<strong>{promotionTypeLabels[detail.type]}</strong></span><span>Estado<strong>{promotionStatusLabels[getPromotionStatus(detail, now)]}</strong></span><span>Participantes<strong>{getPromotionParticipants(detail, products, categories).join(", ") || "Sin participantes"}</strong></span><span>Vigencia<strong>{dateTime(detail.startsAt)} – {dateTime(detail.endsAt)}</strong></span><span>Usos<strong>{detail.uses}{detail.usageLimit === null ? "" : " / " + detail.usageLimit}</strong></span><span>Compra mínima<strong>{money(detail.minimumPurchase)}</strong></span><span>Acumulable<strong>{detail.accumulable ? "Sí" : "No"}</strong></span>{detail.couponCode && <span>Código<strong>{detail.couponCode}</strong></span>}</div><button type="button" className="catalog-button catalog-button-primary" onClick={() => { setDetail(null); openEdit(detail); }}>Editar promoción</button></div>
    </section></div>}

    {deleteTarget && <ConfirmationDialog title="Eliminar promoción" description={"Se eliminará “" + deleteTarget.name + "” del catálogo de esta sucursal."} confirmLabel="Eliminar promoción" destructive onCancel={() => setDeleteTarget(null)} onConfirm={() => { onDelete(deleteTarget.id); setDeleteTarget(null); }} />}
  </div>;
}
