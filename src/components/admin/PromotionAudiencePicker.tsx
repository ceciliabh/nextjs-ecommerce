"use client";

import type { Product, StoreCategory } from "@/src/lib/products";

interface Props {
  products: Product[];
  categories: StoreCategory[];
  productIds: string[];
  categoryIds: string[];
  onProductsChange: (ids: string[]) => void;
  onCategoriesChange: (ids: string[]) => void;
}

function toggle(values: string[], value: string) {
  return values.includes(value) ? values.filter((item) => item !== value) : [...values, value];
}

export default function PromotionAudiencePicker({
  products,
  categories,
  productIds,
  categoryIds,
  onProductsChange,
  onCategoriesChange,
}: Props) {
  return <div className="promo-audience-grid">
    <fieldset className="promo-audience-fieldset">
      <legend>Productos participantes</legend>
      <div className="promo-check-list">{products.map((product) => <label key={product.id}><input type="checkbox" checked={productIds.includes(product.id)} onChange={() => onProductsChange(toggle(productIds, product.id))} /><span>{product.name}</span></label>)}</div>
    </fieldset>
    <fieldset className="promo-audience-fieldset">
      <legend>Categorías participantes</legend>
      <div className="promo-check-list">{categories.map((category) => <label key={category.id}><input type="checkbox" checked={categoryIds.includes(category.id)} onChange={() => onCategoriesChange(toggle(categoryIds, category.id))} /><span>{category.name}</span></label>)}</div>
    </fieldset>
  </div>;
}
