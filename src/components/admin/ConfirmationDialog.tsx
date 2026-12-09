"use client";

import { AlertTriangle } from "lucide-react";

interface Props {
  title: string;
  description: string;
  confirmLabel: string;
  destructive?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export default function ConfirmationDialog({ title, description, confirmLabel, destructive = false, onCancel, onConfirm }: Props) {
  return <div className="catalog-confirm-backdrop" onClick={onCancel}><section className="catalog-confirm-dialog" role="alertdialog" aria-modal="true" aria-labelledby="catalog-confirm-title" onClick={(event) => event.stopPropagation()}>
    <span className={`catalog-confirm-icon${destructive ? " is-destructive" : ""}`}><AlertTriangle size={21} /></span>
    <h2 id="catalog-confirm-title">{title}</h2><p>{description}</p>
    <div className="catalog-confirm-actions"><button type="button" className="catalog-button catalog-button-light" onClick={onCancel}>Volver</button><button type="button" className={`catalog-button${destructive ? " catalog-button-danger" : " catalog-button-primary"}`} onClick={onConfirm}>{confirmLabel}</button></div>
  </section></div>;
}
