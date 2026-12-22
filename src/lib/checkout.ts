import type { TenantId } from "@/src/lib/products";
import { demoTenantSettings } from "@/src/features/tenants/demo";

export interface CheckoutConfig {
  delivery: { available: boolean; cost: number; estimate: string; areaNote: string };
  bankTransfer: { bank: string; beneficiary: string; clabe: string; account: string };
}

// Mock checkout configuration is projected from each tenant's settings fixture.
function checkoutConfigFor(tenantId: TenantId, areaNote: string): CheckoutConfig {
  const settings = demoTenantSettings[tenantId];
  const delivery = settings.deliveryMethods.find((method) => method.enabled && method.type === "delivery");
  const transfer = settings.paymentMethods.find((method) => method.enabled && method.type === "bank_transfer");
  const details = transfer?.publicDetails ?? {};
  return {
    delivery: {
      available: Boolean(delivery),
      cost: (delivery?.feeMinor ?? 0) / 100,
      estimate: delivery?.estimateLabel ?? "Por confirmar",
      areaNote,
    },
    bankTransfer: {
      bank: details.bank ?? "Banco Ejemplo",
      beneficiary: details.beneficiary ?? settings.storefront.displayName,
      clabe: details.clabe ?? "",
      account: details.account ?? "",
    },
  };
}

export const checkoutConfig: Record<TenantId, CheckoutConfig> = {
  "sucursal-a": checkoutConfigFor("sucursal-a", "Cobertura de ejemplo en un radio de 5 km."),
  "sucursal-b": checkoutConfigFor("sucursal-b", "Cobertura de ejemplo en un radio de 7 km."),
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
  tenantId: TenantId;
  tenantName: string;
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
