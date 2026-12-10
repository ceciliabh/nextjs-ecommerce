"use client";

import { Minus, Plus } from "lucide-react";

interface Props {
  quantity: number;
  decreaseLabel: string;
  increaseLabel: string;
  onDecrease: () => void;
  onIncrease: () => void;
}

export default function QuantityControl({ quantity, decreaseLabel, increaseLabel, onDecrease, onIncrease }: Props) {
  return (
    <div className="quantity-control" role="group" aria-label={"Cantidad: " + quantity}>
      <button type="button" aria-label={decreaseLabel} onClick={onDecrease}><Minus size={15} /></button>
      <span aria-live="polite">{quantity}</span>
      <button type="button" aria-label={increaseLabel} onClick={onIncrease}><Plus size={15} /></button>
    </div>
  );
}
