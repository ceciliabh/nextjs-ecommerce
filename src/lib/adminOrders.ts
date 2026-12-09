import type { BranchId } from "@/src/lib/products";

export type AdminOrderStatus =
  | "pending_confirmation"
  | "confirmed"
  | "preparing"
  | "ready"
  | "on_the_way"
  | "delivered"
  | "rejected"
  | "cancelled";

export type AdminPaymentMethod = "Transferencia bancaria" | "Efectivo al recibir";

export interface AdminOrderItem {
  id: string;
  name: string;
  unit: string;
  quantity: number;
  actualQuantity?: number;
  weighed: boolean;
  unitPrice: number;
  discountPerUnit: number;
}

export interface PaymentProof {
  fileName: string;
  uploadedAt: string;
  amount: number;
}

export interface AdminOrder {
  id: string;
  branchId: BranchId;
  orderNumber: string;
  createdAt: string;
  customerName: string;
  phone: string;
  address: string;
  paymentMethod: AdminPaymentMethod;
  paymentProof?: PaymentProof;
  status: AdminOrderStatus;
  items: AdminOrderItem[];
  shippingCost: number;
  observation?: string;
  resolutionReason?: string;
}

export const workflowStatuses: AdminOrderStatus[] = [
  "pending_confirmation",
  "confirmed",
  "preparing",
  "ready",
  "on_the_way",
  "delivered",
];

export const statusLabels: Record<AdminOrderStatus, string> = {
  pending_confirmation: "Pendiente de confirmación",
  confirmed: "Confirmado",
  preparing: "En preparación",
  ready: "Listo para entregar",
  on_the_way: "En camino",
  delivered: "Entregado",
  rejected: "Rechazado",
  cancelled: "Cancelado",
};

export function getOrderAmounts(order: AdminOrder) {
  const subtotal = order.items.reduce((sum, item) => sum + (item.actualQuantity ?? item.quantity) * item.unitPrice, 0);
  const discounts = order.items.reduce((sum, item) => sum + (item.actualQuantity ?? item.quantity) * item.discountPerUnit, 0);
  return { subtotal, discounts, shipping: order.shippingCost, total: subtotal - discounts + order.shippingCost };
}

function previousDate(dateKey: string) {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day - 1)).toISOString().slice(0, 10);
}

function makeOrder(date: string, time: string, data: Omit<AdminOrder, "createdAt">): AdminOrder {
  return { ...data, createdAt: `${date}T${time}:00` };
}

export function createMockOrders(today: string): Record<BranchId, AdminOrder[]> {
  const yesterday = previousDate(today);
  return {
    "sucursal-a": [
      makeOrder(today, "09:18", {
        id: "a-001", branchId: "sucursal-a", orderNumber: "LH-A-2412-001", customerName: "Lucía Morales", phone: "55 2145 7801", address: "Calle Fresno 18, Col. Jardines, Ciudad de México, C.P. 03100", paymentMethod: "Transferencia bancaria", paymentProof: { fileName: "comprobante_LH-A-2412-001.jpg", uploadedAt: `${today}T09:22:00`, amount: 138 }, status: "pending_confirmation", shippingCost: 35, observation: "Tocar el timbre dos veces; hay un perro en el patio.", items: [
          { id: "a1-i1", name: "Mango ataúlfo", unit: "kg", quantity: 1, weighed: true, unitPrice: 48, discountPerUnit: 9 },
          { id: "a1-i2", name: "Aguacate Hass", unit: "kg", quantity: 1, weighed: true, unitPrice: 72, discountPerUnit: 8 },
        ]
      }),
      makeOrder(today, "08:52", {
        id: "a-002", branchId: "sucursal-a", orderNumber: "LH-A-2412-002", customerName: "María López", phone: "55 8764 2210", address: "Av. del Parque 204, Col. Las Flores, Ciudad de México, C.P. 03120", paymentMethod: "Efectivo al recibir", status: "confirmed", shippingCost: 35, observation: "Por favor llamar al llegar.", items: [
          { id: "a2-i1", name: "Pechuga de pollo", unit: "kg", quantity: 1, weighed: true, unitPrice: 149, discountPerUnit: 0 },
          { id: "a2-i2", name: "Espinaca baby", unit: "manojo", quantity: 2, weighed: false, unitPrice: 24, discountPerUnit: 0 },
        ]
      }),
      makeOrder(today, "08:27", {
        id: "a-003", branchId: "sucursal-a", orderNumber: "LH-A-2412-003", customerName: "Carlos Romero", phone: "55 4420 1903", address: "Calle Encino 45, Col. San Miguel, Ciudad de México, C.P. 03140", paymentMethod: "Efectivo al recibir", status: "preparing", shippingCost: 35, observation: "Tomates firmes, por favor.", items: [
          { id: "a3-i1", name: "Pechuga de pollo", unit: "kg", quantity: 1, actualQuantity: 1.08, weighed: true, unitPrice: 149, discountPerUnit: 0 },
          { id: "a3-i2", name: "Jitomate saladet", unit: "kg", quantity: 2, actualQuantity: 1.92, weighed: true, unitPrice: 28, discountPerUnit: 0 },
        ]
      }),
      makeOrder(today, "07:54", {
        id: "a-004", branchId: "sucursal-a", orderNumber: "LH-A-2412-004", customerName: "Ana Ruiz", phone: "55 3319 8512", address: "Privada del Olivo 9, Col. Jardines, Ciudad de México, C.P. 03100", paymentMethod: "Transferencia bancaria", paymentProof: { fileName: "transferencia_004.png", uploadedAt: `${today}T07:59:00`, amount: 196 }, status: "ready", shippingCost: 35, items: [
          { id: "a4-i1", name: "Fresa seleccionada", unit: "charola · 500 g", quantity: 2, weighed: false, unitPrice: 52, discountPerUnit: 0 },
          { id: "a4-i2", name: "Pierna y muslo", unit: "kg", quantity: 1, weighed: true, actualQuantity: 1, unitPrice: 88, discountPerUnit: 10 },
        ]
      }),
      makeOrder(today, "07:31", {
        id: "a-005", branchId: "sucursal-a", orderNumber: "LH-A-2412-005", customerName: "Jorge Hernández", phone: "55 1208 4190", address: "Calle Cedro 103, Col. Las Flores, Ciudad de México, C.P. 03120", paymentMethod: "Efectivo al recibir", status: "on_the_way", shippingCost: 35, observation: "Dejar con recepción si no contesto.", items: [
          { id: "a5-i1", name: "Plátano Chiapas", unit: "kg", quantity: 2, weighed: true, actualQuantity: 2, unitPrice: 26, discountPerUnit: 0 },
          { id: "a5-i2", name: "Jitomate saladet", unit: "kg", quantity: 1, weighed: true, actualQuantity: 1, unitPrice: 28, discountPerUnit: 0 },
        ]
      }),
      makeOrder(today, "06:42", {
        id: "a-006", branchId: "sucursal-a", orderNumber: "LH-A-2412-006", customerName: "Sofía Cruz", phone: "55 2055 7788", address: "Cda. de las Rosas 6, Col. San Miguel, Ciudad de México, C.P. 03140", paymentMethod: "Transferencia bancaria", status: "delivered", shippingCost: 35, items: [
          { id: "a6-i1", name: "Aguacate Hass", unit: "kg", quantity: 1, weighed: true, actualQuantity: 1, unitPrice: 72, discountPerUnit: 8 },
          { id: "a6-i2", name: "Fresa seleccionada", unit: "charola · 500 g", quantity: 1, weighed: false, unitPrice: 52, discountPerUnit: 0 },
        ]
      }),
      makeOrder(yesterday, "18:06", {
        id: "a-007", branchId: "sucursal-a", orderNumber: "LH-A-2412-007", customerName: "Pedro Salas", phone: "55 6702 1122", address: "Calle Pino 10, Col. Centro, Ciudad de México, C.P. 06010", paymentMethod: "Efectivo al recibir", status: "cancelled", shippingCost: 35, resolutionReason: "El cliente solicitó cancelar por cambio de horario.", items: [
          { id: "a7-i1", name: "Mango ataúlfo", unit: "kg", quantity: 2, weighed: true, unitPrice: 48, discountPerUnit: 9 },
        ]
      }),
    ],
    "sucursal-b": [
      makeOrder(today, "09:24", {
        id: "b-001", branchId: "sucursal-b", orderNumber: "LH-B-2412-001", customerName: "Valeria Santos", phone: "55 6712 2509", address: "Av. del Mercado 22, Col. Centro, Ciudad de México, C.P. 06020", paymentMethod: "Efectivo al recibir", status: "pending_confirmation", observation: "Si no hay manzana gala, no sustituir.", shippingCost: 29, items: [
          { id: "b1-i1", name: "Manzana gala", unit: "kg", quantity: 2, weighed: true, unitPrice: 46, discountPerUnit: 0 },
          { id: "b1-i2", name: "Leche entera", unit: "litro", quantity: 2, weighed: false, unitPrice: 31, discountPerUnit: 0 },
        ]
      }),
      makeOrder(today, "09:02", {
        id: "b-002", branchId: "sucursal-b", orderNumber: "LH-B-2412-002", customerName: "Emilio Vargas", phone: "55 0911 7422", address: "Calle Morelos 15, Col. San Rafael, Ciudad de México, C.P. 06470", paymentMethod: "Transferencia bancaria", paymentProof: { fileName: "comprobante_B002.pdf", uploadedAt: `${today}T09:07:00`, amount: 145 }, status: "confirmed", shippingCost: 29, items: [
          { id: "b2-i1", name: "Naranja para jugo", unit: "kg", quantity: 2, weighed: true, unitPrice: 38, discountPerUnit: 6 },
          { id: "b2-i2", name: "Queso panela", unit: "250 g", quantity: 1, weighed: false, unitPrice: 56, discountPerUnit: 0 },
        ]
      }),
      makeOrder(today, "08:40", {
        id: "b-003", branchId: "sucursal-b", orderNumber: "LH-B-2412-003", customerName: "Regina Torres", phone: "55 2008 1774", address: "Calle Naranjo 84, Col. San Rafael, Ciudad de México, C.P. 06470", paymentMethod: "Efectivo al recibir", status: "preparing", shippingCost: 29, observation: "Calabacitas medianas, no muy grandes.", items: [
          { id: "b3-i1", name: "Bistec de res", unit: "kg", quantity: 1, actualQuantity: 0.96, weighed: true, unitPrice: 198, discountPerUnit: 0 },
          { id: "b3-i2", name: "Calabacita italiana", unit: "kg", quantity: 1, weighed: true, unitPrice: 30, discountPerUnit: 0 },
        ]
      }),
      makeOrder(today, "08:12", {
        id: "b-004", branchId: "sucursal-b", orderNumber: "LH-B-2412-004", customerName: "Mateo Ríos", phone: "55 3322 0546", address: "Calle República 9, Col. Centro, Ciudad de México, C.P. 06020", paymentMethod: "Transferencia bancaria", paymentProof: { fileName: "transferencia_B004.jpg", uploadedAt: `${today}T08:18:00`, amount: 177 }, status: "ready", shippingCost: 29, items: [
          { id: "b4-i1", name: "Bistec de res", unit: "kg", quantity: 0.75, actualQuantity: 0.75, weighed: true, unitPrice: 198, discountPerUnit: 0 },
          { id: "b4-i2", name: "Huevo blanco", unit: "docena", quantity: 1, weighed: false, unitPrice: 48, discountPerUnit: 0 },
        ]
      }),
      makeOrder(today, "07:36", {
        id: "b-005", branchId: "sucursal-b", orderNumber: "LH-B-2412-005", customerName: "Isabel Ponce", phone: "55 1182 6420", address: "Calle 5 de Mayo 31, Col. Centro, Ciudad de México, C.P. 06020", paymentMethod: "Efectivo al recibir", status: "on_the_way", shippingCost: 29, items: [
          { id: "b5-i1", name: "Arroz extra", unit: "bolsa · 1 kg", quantity: 2, weighed: false, unitPrice: 29, discountPerUnit: 0 },
          { id: "b5-i2", name: "Naranja para jugo", unit: "kg", quantity: 1, weighed: true, actualQuantity: 1, unitPrice: 38, discountPerUnit: 6 },
        ]
      }),
      makeOrder(today, "07:05", {
        id: "b-006", branchId: "sucursal-b", orderNumber: "LH-B-2412-006", customerName: "Daniela León", phone: "55 1900 4562", address: "Av. Hidalgo 70, Col. Centro, Ciudad de México, C.P. 06020", paymentMethod: "Efectivo al recibir", status: "delivered", shippingCost: 29, items: [
          { id: "b6-i1", name: "Pollo entero", unit: "kg", quantity: 1.6, actualQuantity: 1.6, weighed: true, unitPrice: 92, discountPerUnit: 0 },
          { id: "b6-i2", name: "Brócoli", unit: "pieza", quantity: 1, weighed: false, unitPrice: 34, discountPerUnit: 0 },
        ]
      }),
      makeOrder(yesterday, "17:18", {
        id: "b-007", branchId: "sucursal-b", orderNumber: "LH-B-2412-007", customerName: "Arturo Gil", phone: "55 7115 9210", address: "Calle Guerrero 18, Col. Centro, Ciudad de México, C.P. 06020", paymentMethod: "Efectivo al recibir", status: "rejected", shippingCost: 29, resolutionReason: "No fue posible contactar al cliente para validar la dirección.", items: [
          { id: "b7-i1", name: "Queso panela", unit: "250 g", quantity: 2, weighed: false, unitPrice: 56, discountPerUnit: 0 },
        ]
      }),
    ],
  };
}

export function getLocalDateKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
