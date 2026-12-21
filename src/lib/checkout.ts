import type { BranchId } from "@/src/lib/products";

export interface CheckoutConfig {
  delivery: { available: boolean; cost: number; estimate: string; areaNote: string };
  bankTransfer: { bank: string; beneficiary: string; clabe: string; account: string };
}

// Información ficticia para la interfaz. No corresponde a cuentas bancarias reales.
export const checkoutConfig: Record<BranchId, CheckoutConfig> = {
  "sucursal-a": {
    delivery: { available: true, cost: 35, estimate: "2 a 3 horas", areaNote: "Cobertura de ejemplo en un radio de 5 km." },
    bankTransfer: { bank: "Banco Ejemplo", beneficiary: "La Huerta Sucursal A", clabe: "000 000 000000000000", account: "0000000000" },
  },
  "sucursal-b": {
    delivery: { available: true, cost: 29, estimate: "60 a 90 minutos", areaNote: "Cobertura de ejemplo en un radio de 7 km." },
    bankTransfer: { bank: "Banco Ejemplo", beneficiary: "La Huerta Sucursal B", clabe: "000 000 000000000001", account: "0000000001" },
  },
};

export interface PriceLine { price: number; previousPrice?: number; quantity: number }

export function calculateCartTotals(items: PriceLine[], deliveryCost = 0) {
  const referencePrice = (item: PriceLine) => item.previousPrice !== undefined && item.previousPrice > item.price ? item.previousPrice : item.price;
  const subtotal = items.reduce((sum, item) => sum + referencePrice(item) * item.quantity, 0);
  const discounts = items.reduce((sum, item) => sum + (referencePrice(item) - item.price) * item.quantity, 0);
  const productsTotal = subtotal - discounts;
  return { subtotal, discounts, productsTotal, deliveryCost, total: productsTotal + deliveryCost };
}

export interface CheckoutAddress {
  recipient: string;
  phone: string;
  postalCode: string;
  state: string;
  municipality: string;
  neighborhood: string;
  street: string;
  references: string;
}

export type CheckoutPaymentMethod = "bank-transfer" | "cash";
export type CheckoutDeliveryMethod = "home-delivery";

export interface CheckoutOrderLine extends PriceLine {
  id: string;
  name: string;
  image: string;
  unit: string;
}

export interface CheckoutOrderDraft {
  branchId: BranchId;
  branchName: string;
  customerName?: string;
  customerEmail?: string;
  customerId?: string;
  address: CheckoutAddress;
  deliveryMethod: CheckoutDeliveryMethod;
  paymentMethod: CheckoutPaymentMethod;
  deliveryEstimate: string;
  items: CheckoutOrderLine[];
  subtotal: number;
  discounts: number;
  productsTotal: number;
  deliveryCost: number;
  total: number;
}

export interface MockOrder extends CheckoutOrderDraft {
  orderNumber: string;
  status: "test";
  createdAt: string;
}

// Borde de dominio local: sustituible por una solicitud a FastAPI en la siguiente fase.
export function createMockOrder(draft: CheckoutOrderDraft): MockOrder {
  const dateCode = new Date().toISOString().slice(0, 10).replaceAll("-", "");
  const suffix = Math.random().toString(36).slice(2, 7).toUpperCase();
  return { ...draft, orderNumber: `LH-${dateCode}-${suffix}`, status: "test", createdAt: new Date().toISOString() };
}
