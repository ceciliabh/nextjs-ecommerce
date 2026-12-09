"use client";

import type { PromotionType } from "@/src/lib/promotions";

interface Props {
  type: PromotionType;
  value: string;
  minimumQuantity: string;
  couponCode: string;
  onValueChange: (value: string) => void;
  onMinimumQuantityChange: (value: string) => void;
  onCouponCodeChange: (value: string) => void;
}

const discountUnits: Partial<Record<PromotionType, string>> = {
  percentage: "%",
  fixed: "$",
  special_price: "$",
  volume: "%",
  coupon: "%",
};

export default function PromotionRuleFields({
  type,
  value,
  minimumQuantity,
  couponCode,
  onValueChange,
  onMinimumQuantityChange,
  onCouponCodeChange,
}: Props) {
  if (type === "two_for_one") {
    return <div className="promo-rule-note"><strong>Regla 2x1</strong><span>El descuento se calcula al agregar dos unidades elegibles.</span></div>;
  }

  return <div className="promo-rule-grid">
    {type !== "bundle" && <label className="catalog-field">
      {type === "special_price" ? "Precio especial por unidad" : type === "fixed" ? "Descuento por unidad" : type === "volume" ? "Descuento por volumen" : type === "coupon" ? "Descuento del cupón" : "Descuento"}
      <span className="promo-value-input"><i>{discountUnits[type]}</i><input required type="number" min={type === "special_price" ? "0" : "0.01"} max={["percentage", "volume", "coupon"].includes(type) ? "100" : undefined} step="0.01" value={value} onChange={(event) => onValueChange(event.target.value)} /></span>
      <small>{type === "special_price" ? "Precio final por unidad." : type === "fixed" ? "Se resta al precio regular por unidad." : "Porcentaje aplicado a los productos participantes."}</small>
    </label>}
    {type === "bundle" && <label className="catalog-field">
      Precio especial del combo
      <span className="promo-value-input"><i>$</i><input required type="number" min="0.01" step="0.01" value={value} onChange={(event) => onValueChange(event.target.value)} /></span>
      <small>Precio total del conjunto participante.</small>
    </label>}
    {["volume", "bundle"].includes(type) && <label className="catalog-field">
      {type === "bundle" ? "Productos mínimos del combo" : "Cantidad mínima"}
      <input required type="number" min={type === "bundle" ? "2" : "2"} step="1" value={minimumQuantity} onChange={(event) => onMinimumQuantityChange(event.target.value)} />
      <small>{type === "bundle" ? "El combo debe incluir dos o más productos." : "Unidades o kg necesarios para obtener el descuento."}</small>
    </label>}
    {type === "coupon" && <label className="catalog-field">
      Código promocional
      <input required maxLength={24} value={couponCode} onChange={(event) => onCouponCodeChange(event.target.value.toUpperCase())} placeholder="HUERTA10" />
      <small>El cupón queda listo para una futura captura en checkout.</small>
    </label>}
  </div>;
}
