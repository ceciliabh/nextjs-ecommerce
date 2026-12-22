import { createMockOrders, getOrderAmounts, statusLabels, type AdminOrder } from "@/src/lib/adminOrders";
import { getTenant, type TenantId } from "@/src/lib/products";
import { resolveDemoTenant } from "@/src/features/tenants/resolve";
import type { CheckoutAddress, MockOrder } from "@/src/lib/checkout";

export interface CustomerAddress extends CheckoutAddress { id: string; label: string; isDefault: boolean }
export interface CustomerOrder {
  id: string; orderNumber: string; createdAt: string; tenantId: TenantId; tenantName: string;
  total: number; status: string;
  items: { id: string; name: string; unit: string; quantity: number; unitPrice: number }[];
  address: CheckoutAddress; paymentMethod: string; customerId?: string; email: string; customerName: string; guest: boolean;
}
export interface MockCustomer {
  id: string; firstName: string; lastName: string; email: string; phone: string; registeredAt: string;
  status: "Activo" | "Suspendido"; addresses: CustomerAddress[];
}
export interface CustomerData { customers: MockCustomer[]; orders: CustomerOrder[] }

const DATA_KEY = "la-huerta-customer-data-v1";
const SESSION_KEY = "la-huerta-customer-session-v1";

export const emptyAddress = (parts: Partial<CheckoutAddress> = {}): CheckoutAddress => ({
  recipient: "", phone: "", postalCode: "", state: "", municipality: "", neighborhood: "", street: "", references: "", ...parts,
});

const address = (id: string, label: string, recipient: string, phone: string, postalCode: string, municipality: string, neighborhood: string, street: string, references: string, isDefault = true): CustomerAddress => ({
  id, label, isDefault,
  ...emptyAddress({ recipient, phone, postalCode, state: "Ciudad de México", municipality, neighborhood, street, references }),
});

function accountSeeds(): MockCustomer[] {
  return [
    { id: "demo-lucia", firstName: "Lucía", lastName: "Morales", email: "lucia@lahuerta.mx", phone: "5521457801", registeredAt: "2024-06-14", status: "Activo", addresses: [address("lucia-home", "Casa", "Lucía Morales", "5521457801", "03100", "Benito Juárez", "Jardines", "Calle Fresno 18", "Portón verde, timbre a la izquierda."), address("lucia-work", "Trabajo", "Lucía Morales", "5521457801", "03120", "Benito Juárez", "Las Flores", "Av. del Parque 204", "Recepción en planta baja.", false)] },
    { id: "demo-maria", firstName: "María", lastName: "López", email: "maria@lahuerta.mx", phone: "5587642210", registeredAt: "2025-02-03", status: "Activo", addresses: [address("maria-home", "Casa", "María López", "5587642210", "03120", "Benito Juárez", "Las Flores", "Av. del Parque 204", "Llamar al llegar.")] },
    { id: "demo-valeria", firstName: "Valeria", lastName: "Santos", email: "valeria@lahuerta.mx", phone: "5567122509", registeredAt: "2025-05-21", status: "Activo", addresses: [address("valeria-home", "Casa", "Valeria Santos", "5567122509", "06020", "Cuauhtémoc", "Centro", "Av. del Mercado 22", "Edificio frente al mercado.")] },
    { id: "demo-emilio", firstName: "Emilio", lastName: "Vargas", email: "emilio@lahuerta.mx", phone: "5509117422", registeredAt: "2025-11-09", status: "Activo", addresses: [address("emilio-home", "Casa", "Emilio Vargas", "5509117422", "06470", "Cuauhtémoc", "San Rafael", "Calle Morelos 15", "Departamento 2.")] },
  ];
}

function fromAdminOrder(order: AdminOrder, customer: MockCustomer): CustomerOrder {
  const amounts = getOrderAmounts(order);
  return {
    id: order.id, orderNumber: order.orderNumber, createdAt: order.createdAt, tenantId: order.tenantId,
    tenantName: getTenant(order.tenantId)?.shortName ?? "Tienda", total: amounts.total, status: statusLabels[order.status],
    items: order.items.map((item) => ({ id: item.id, name: item.name, unit: item.unit, quantity: item.actualQuantity ?? item.quantity, unitPrice: item.unitPrice - item.discountPerUnit })),
    address: { ...(customer.addresses[0] ?? emptyAddress()) }, paymentMethod: order.paymentMethod,
    customerId: customer.id, email: customer.email, customerName: `${customer.firstName} ${customer.lastName}`, guest: false,
  };
}

function seedData(): CustomerData {
  const customers = accountSeeds();
  const orders = createMockOrders(new Date().toISOString().slice(0, 10));
  return {
    customers,
    orders: [fromAdminOrder(orders["sucursal-a"][0], customers[0]), fromAdminOrder(orders["sucursal-a"][1], customers[1]), fromAdminOrder(orders["sucursal-b"][0], customers[2]), fromAdminOrder(orders["sucursal-b"][1], customers[3])],
  };
}

function migrateStoredCustomerOrder(value: unknown): CustomerOrder | undefined {
  if (!value || typeof value !== "object") return undefined;
  const record = value as Record<string, unknown>;
  const tenantKey = typeof record.tenantId === "string" ? record.tenantId : typeof record.branchId === "string" ? record.branchId : "";
  const tenant = resolveDemoTenant(tenantKey);
  if (!tenant || typeof record.id !== "string" || typeof record.orderNumber !== "string") return undefined;
  const fields = { ...record };
  delete fields.branchId;
  delete fields.branchName;
  return {
    ...fields,
    tenantId: tenant.id,
    tenantName: typeof record.tenantName === "string" ? record.tenantName : typeof record.branchName === "string" ? record.branchName : tenant.shortName,
  } as unknown as CustomerOrder;
}

export function loadCustomerData(): CustomerData {
  const seed = seedData();
  if (typeof window === "undefined") return seed;
  try {
    const raw = window.localStorage.getItem(DATA_KEY);
    if (!raw) return seed;
    const parsed = JSON.parse(raw) as Partial<CustomerData>;
    const customers = new Map(seed.customers.map((customer) => [customer.id, customer]));
    for (const customer of Array.isArray(parsed.customers) ? parsed.customers : []) customers.set(customer.id, customer);
    const savedOrders = (Array.isArray(parsed.orders) ? parsed.orders : []).map(migrateStoredCustomerOrder).filter((order): order is CustomerOrder => order !== undefined);
    const mergedOrders = [...seed.orders, ...savedOrders];
    return { customers: [...customers.values()], orders: [...new Map(mergedOrders.map((order) => [order.id, order])).values()] };
  } catch {
    return seed;
  }
}

export function saveCustomerData(data: CustomerData) {
  if (typeof window !== "undefined") window.localStorage.setItem(DATA_KEY, JSON.stringify(data));
}

export function loadCustomerSession() {
  return typeof window === "undefined" ? null : window.localStorage.getItem(SESSION_KEY);
}

export function saveCustomerSession(id: string | null) {
  if (typeof window === "undefined") return;
  if (id) window.localStorage.setItem(SESSION_KEY, id);
  else window.localStorage.removeItem(SESSION_KEY);
}

export function checkoutOrderToCustomerOrder(order: MockOrder, buyer: { name: string; email: string; customerId?: string }): CustomerOrder {
  return {
    id: order.orderNumber, orderNumber: order.orderNumber, createdAt: order.createdAt, tenantId: order.tenantId, tenantName: order.tenantName,
    total: order.total, status: "Pedido recibido",
    items: order.items.map((item) => ({ id: item.id, name: item.name, unit: item.unit, quantity: item.quantity, unitPrice: item.price })),
    address: order.address, paymentMethod: order.paymentMethod === "bank-transfer" ? "Transferencia bancaria" : "Efectivo al recibir",
    customerId: buyer.customerId, email: buyer.email, customerName: buyer.name, guest: !buyer.customerId,
  };
}

export function makeCustomerId() {
  return `customer-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}
