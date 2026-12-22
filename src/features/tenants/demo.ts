import type { Tenant, TenantSettings } from "./types";

const photo = (id: string, width = 900) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85`;

export const demoTenants: Tenant[] = [
  {
    id: "sucursal-a", slug: "negocio-a", legacyReferenceId: "sucursal-a",
    name: "La Huerta · Sucursal A", shortName: "Sucursal A", tagline: "Verdulería & pollería",
    description: "Frutas y verduras de temporada, más pollo fresco preparado con cuidado todos los días.",
    image: photo("photo-1542838132-92c53300491e", 1400), address: "Av. Las Flores 184, Col. Jardines",
    phone: "55 4820 1635", hours: "Lun–Sáb · 8:00 a 19:00",
    categories: [
      { id: "frutas", name: "Frutas", image: photo("photo-1610832958506-aa56368176cf"), description: "Dulces y de temporada" },
      { id: "verduras", name: "Verduras", image: photo("photo-1540420773420-3366772f4999"), description: "Frescas para tu mesa" },
      { id: "polleria", name: "Pollería", image: photo("photo-1604503468506-a8da13d82791"), description: "Corte fresco del día" },
    ], status: "active", onboardingStatus: "approved", createdAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "sucursal-b", slug: "negocio-b", legacyReferenceId: "sucursal-b",
    name: "La Huerta · Sucursal B", shortName: "Sucursal B", tagline: "Tu mercado de todos los días",
    description: "Todo lo de la huerta, pollo y carne fresca, lácteos, abarrotes y sabores de temporada.",
    image: photo("photo-1604719312566-8912e9c8a213", 1400), address: "Calle del Mercado 52, Col. Centro",
    phone: "55 4820 2187", hours: "Lun–Dom · 7:30 a 20:00",
    categories: [
      { id: "frutas", name: "Frutas", image: photo("photo-1610832958506-aa56368176cf"), description: "Dulces y de temporada" },
      { id: "verduras", name: "Verduras", image: photo("photo-1540420773420-3366772f4999"), description: "Frescas para tu mesa" },
      { id: "abarrotes", name: "Abarrotes", image: photo("photo-1604719312566-8912e9c8a213"), description: "Lo esencial de la despensa" },
      { id: "polleria", name: "Pollería", image: photo("photo-1604503468506-a8da13d82791"), description: "Corte fresco del día" },
      { id: "carniceria", name: "Carnicería", image: photo("photo-1607623814075-e51df1bdc82f"), description: "Cortes seleccionados" },
      { id: "lacteos", name: "Lácteos", image: photo("photo-1550583724-b2692b85b150"), description: "Frescos para cada día" },
      { id: "temporada", name: "De temporada", image: photo("photo-1547514701-42782101795e"), description: "Algo rico y diferente" },
    ], status: "active", onboardingStatus: "approved", createdAt: "2026-01-01T00:00:00.000Z",
  },
];

export const demoTenantSettings: Record<Tenant["id"], TenantSettings> = {
  "sucursal-a": {
    tenantId: "sucursal-a", locale: "es-MX", currency: "MXN", timeZone: "America/Mexico_City",
    storefront: { enabled: true, displayName: "La Huerta · Sucursal A", description: "Fresco, rico y de aquí." },
    paymentMethods: [
      { id: "a-transfer", type: "bank_transfer", enabled: true, displayName: "Transferencia bancaria", publicDetails: { bank: "Banco Ejemplo", beneficiary: "La Huerta Sucursal A", clabe: "000 000 000000000000", account: "0000000000" } },
      { id: "a-cash", type: "cash", enabled: true, displayName: "Efectivo al recibir" },
    ], deliveryMethods: [{ id: "a-delivery", type: "delivery", enabled: true, feeMinor: 3500, estimateLabel: "2 a 3 horas" }],
  },
  "sucursal-b": {
    tenantId: "sucursal-b", locale: "es-MX", currency: "MXN", timeZone: "America/Mexico_City",
    storefront: { enabled: true, displayName: "La Huerta · Sucursal B", description: "Fresco, rico y de aquí." },
    paymentMethods: [
      { id: "b-transfer", type: "bank_transfer", enabled: true, displayName: "Transferencia bancaria", publicDetails: { bank: "Banco Ejemplo", beneficiary: "La Huerta Sucursal B", clabe: "000 000 000000000001", account: "0000000001" } },
      { id: "b-cash", type: "cash", enabled: true, displayName: "Efectivo al recibir" },
    ], deliveryMethods: [{ id: "b-delivery", type: "delivery", enabled: true, feeMinor: 2900, estimateLabel: "60 a 90 minutos" }],
  },
};
