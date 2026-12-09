import type { CSSProperties } from "react";
import type { StoreCategory } from "@/src/lib/products";

interface Props {
  category: StoreCategory;
  selected?: boolean;
  onClick: () => void;
}

export default function CategoryCard({ category, selected = false, onClick }: Props) {
  const style = { "--category-image": `url("${category.image}")` } as CSSProperties;
  return (
    <button type="button" onClick={onClick} className={`category-card${selected ? " is-selected" : ""}`} style={style}>
      <span className="category-image" role="img" aria-label={category.name} />
      <span className="category-card-copy"><strong>{category.name}</strong><small>{category.description}</small></span>
    </button>
  );
}
