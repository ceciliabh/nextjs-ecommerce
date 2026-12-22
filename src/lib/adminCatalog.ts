import type { TenantId } from "@/src/lib/products";
import { getTenantProducts, tenants, tenantInventory, type Product } from "@/src/lib/products";

export type AdminSaleUnit = "kg" | "g" | "piece" | "bunch" | "liter" | "package" | "case" | "dozen";
export type AdminProductStatus = "active" | "inactive";
export type StockMovementType = "entry" | "exit" | "adjustment";

export const saleUnitLabels: Record<AdminSaleUnit, string> = {
  kg: "Kilogramo (kg)",
  g: "Gramo (g)",
  piece: "Pieza",
  bunch: "Manojo",
  liter: "Litro",
  package: "Paquete",
  case: "Caja",
  dozen: "Docena",
};

export const adminProductStatusLabels: Record<AdminProductStatus, string> = {
  active: "Activo",
  inactive: "Inactivo",
};

export const movementTypeLabels: Record<StockMovementType, string> = {
  entry: "Entrada",
  exit: "Salida",
  adjustment: "Ajuste",
};

export function allowsDecimalQuantity(unit: AdminSaleUnit) {
  return unit === "kg" || unit === "g" || unit === "liter";
}

export interface AdminCategory {
  id: string;
  tenantId: TenantId;
  name: string;
}

export interface LegacyAdminProduct {
  id: string;
  tenantId: TenantId;
  name: string;
  description: string;
  sku: string;
  categoryId: string;
  image: string;
  unit: AdminSaleUnit;
  price: number;
  purchaseCost: number;
  minimumSale: number;
  increment: number;
  status: AdminProductStatus;
}

interface LegacyAdminCatalogData {
  categories: AdminCategory[];
  products: LegacyAdminProduct[];
  inventory: InventoryRecord[];
  movements: StockMovement[];
}

export interface AdminProduct extends Product {
  sku: string;
  categoryId: string;
  saleUnit: AdminSaleUnit;
  purchaseCost: number;
  minimumSale: number;
  increment: number;
  status: AdminProductStatus;
  /** Preserved source value when the old admin mock had a conflicting price. */
  legacyAdminPrice?: number;
  /** Old admin fixture ID retained after joining the public product record. */
  legacyProductId?: string;
}

export interface InventoryRecord {
  productId: string;
  tenantId: TenantId;
  onHand: number;
  reserved: number;
  minimumStock: number;
}

export interface StockMovement {
  id: string;
  tenantId: TenantId;
  productId: string;
  productName: string;
  type: StockMovementType;
  quantity: number;
  before: number;
  after: number;
  reason: string;
  createdAt: string;
  user: string;
}

export interface AdminCatalogData {
  categories: AdminCategory[];
  products: AdminProduct[];
  inventory: InventoryRecord[];
  movements: StockMovement[];
}

export function createLegacyMockCatalog(dateKey: string): LegacyAdminCatalogData {
  const categories: AdminCategory[] = [
    { id: "a-frutas", tenantId: "sucursal-a", name: "Frutas" },
    { id: "a-verduras", tenantId: "sucursal-a", name: "Verduras" },
    { id: "a-polleria", tenantId: "sucursal-a", name: "Pollería" },
    { id: "b-frutas", tenantId: "sucursal-b", name: "Frutas" },
    { id: "b-verduras", tenantId: "sucursal-b", name: "Verduras" },
    { id: "b-abarrotes", tenantId: "sucursal-b", name: "Abarrotes" },
    { id: "b-polleria", tenantId: "sucursal-b", name: "Pollería" },
    { id: "b-carniceria", tenantId: "sucursal-b", name: "Carnicería" },
    { id: "b-lacteos", tenantId: "sucursal-b", name: "Lácteos" },
    { id: "b-temporada", tenantId: "sucursal-b", name: "De temporada" },
  ];

  const products: LegacyAdminProduct[] = [
    { id: "pa-mango", tenantId: "sucursal-a", name: "Mango ataúlfo", description: "Mango dulce de temporada, seleccionado cada mañana.", sku: "A-FRU-001", categoryId: "a-frutas", image: "https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=500&q=80", unit: "kg", price: 39, purchaseCost: 25, minimumSale: 0.5, increment: 0.25, status: "active" },
    { id: "pa-fresa", tenantId: "sucursal-a", name: "Fresa seleccionada", description: "Fresas frescas en charola.", sku: "A-FRU-002", categoryId: "a-frutas", image: "https://images.unsplash.com/photo-1464965911861-746a04b4bca6?auto=format&fit=crop&w=500&q=80", unit: "package", price: 52, purchaseCost: 34, minimumSale: 1, increment: 1, status: "active" },
    { id: "pa-aguacate", tenantId: "sucursal-a", name: "Aguacate Hass", description: "Aguacate en su punto para tu mesa.", sku: "A-VER-003", categoryId: "a-verduras", image: "https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?auto=format&fit=crop&w=500&q=80", unit: "kg", price: 64, purchaseCost: 46, minimumSale: 0.5, increment: 0.25, status: "active" },
    { id: "pa-jitomate", tenantId: "sucursal-a", name: "Jitomate saladet", description: "Jitomate rojo para cocinar.", sku: "A-VER-004", categoryId: "a-verduras", image: "https://images.unsplash.com/photo-1546094096-0df4bcaaa337?auto=format&fit=crop&w=500&q=80", unit: "kg", price: 28, purchaseCost: 17, minimumSale: 0.5, increment: 0.25, status: "active" },
    { id: "pa-espinaca", tenantId: "sucursal-a", name: "Espinaca baby", description: "Hojas tiernas y frescas.", sku: "A-VER-005", categoryId: "a-verduras", image: "https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=500&q=80", unit: "bunch", price: 24, purchaseCost: 13, minimumSale: 1, increment: 1, status: "active" },
    { id: "pa-pollo", tenantId: "sucursal-a", name: "Pechuga de pollo", description: "Pechuga fresca, limpia y sin piel.", sku: "A-POL-006", categoryId: "a-polleria", image: "https://images.unsplash.com/photo-1604503468506-a8da13d82791?auto=format&fit=crop&w=500&q=80", unit: "kg", price: 149, purchaseCost: 118, minimumSale: 0.5, increment: 0.25, status: "active" },
    { id: "pa-platano", tenantId: "sucursal-a", name: "Plátano Chiapas", description: "Plátano dulce para el desayuno.", sku: "A-FRU-007", categoryId: "a-frutas", image: "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?auto=format&fit=crop&w=500&q=80", unit: "kg", price: 26, purchaseCost: 15, minimumSale: 0.5, increment: 0.25, status: "inactive" },

    { id: "pb-manzana", tenantId: "sucursal-b", name: "Manzana gala", description: "Manzana crujiente de sabor dulce.", sku: "B-FRU-101", categoryId: "b-frutas", image: "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=500&q=80", unit: "kg", price: 46, purchaseCost: 31, minimumSale: 0.5, increment: 0.25, status: "active" },
    { id: "pb-naranja", tenantId: "sucursal-b", name: "Naranja para jugo", description: "Naranja jugosa seleccionada.", sku: "B-FRU-102", categoryId: "b-frutas", image: "https://images.unsplash.com/photo-1547514701-42782101795e?auto=format&fit=crop&w=500&q=80", unit: "kg", price: 32, purchaseCost: 21, minimumSale: 1, increment: 0.5, status: "active" },
    { id: "pb-zanahoria", tenantId: "sucursal-b", name: "Zanahoria fresca", description: "Zanahoria para guisos y ensaladas.", sku: "B-VER-103", categoryId: "b-verduras", image: "https://images.unsplash.com/photo-1445282768818-728615cc910a?auto=format&fit=crop&w=500&q=80", unit: "kg", price: 21, purchaseCost: 12, minimumSale: 0.5, increment: 0.25, status: "active" },
    { id: "pb-arroz", tenantId: "sucursal-b", name: "Arroz extra", description: "Arroz de grano seleccionado.", sku: "B-ABA-104", categoryId: "b-abarrotes", image: "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=500&q=80", unit: "package", price: 29, purchaseCost: 19, minimumSale: 1, increment: 1, status: "active" },
    { id: "pb-huevo", tenantId: "sucursal-b", name: "Huevo blanco", description: "Huevo fresco de tamaño grande.", sku: "B-ABA-105", categoryId: "b-abarrotes", image: "https://images.unsplash.com/photo-1506976785307-8732e854ad03?auto=format&fit=crop&w=500&q=80", unit: "dozen", price: 48, purchaseCost: 35, minimumSale: 1, increment: 1, status: "active" },
    { id: "pb-pollo", tenantId: "sucursal-b", name: "Pollo entero", description: "Pollo fresco limpio y listo para cocinar.", sku: "B-POL-106", categoryId: "b-polleria", image: "https://images.unsplash.com/photo-1604503468506-a8da13d82791?auto=format&fit=crop&w=500&q=80", unit: "kg", price: 92, purchaseCost: 73, minimumSale: 1, increment: 0.25, status: "active" },
    { id: "pb-res", tenantId: "sucursal-b", name: "Bistec de res", description: "Corte suave para asar o plancha.", sku: "B-CAR-107", categoryId: "b-carniceria", image: "https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?auto=format&fit=crop&w=500&q=80", unit: "kg", price: 198, purchaseCost: 164, minimumSale: 0.5, increment: 0.25, status: "active" },
    { id: "pb-leche", tenantId: "sucursal-b", name: "Leche entera", description: "Leche para toda la familia.", sku: "B-LAC-108", categoryId: "b-lacteos", image: "https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=500&q=80", unit: "liter", price: 31, purchaseCost: 24, minimumSale: 1, increment: 0.5, status: "inactive" },
  ];

  const inventory: InventoryRecord[] = [
    { productId: "pa-mango", tenantId: "sucursal-a", onHand: 24.5, reserved: 2, minimumStock: 8 },
    { productId: "pa-fresa", tenantId: "sucursal-a", onHand: 14, reserved: 3, minimumStock: 5 },
    { productId: "pa-aguacate", tenantId: "sucursal-a", onHand: 6.75, reserved: 1.25, minimumStock: 8 },
    { productId: "pa-jitomate", tenantId: "sucursal-a", onHand: 32, reserved: 5, minimumStock: 10 },
    { productId: "pa-espinaca", tenantId: "sucursal-a", onHand: 11, reserved: 2, minimumStock: 5 },
    { productId: "pa-pollo", tenantId: "sucursal-a", onHand: 18.4, reserved: 3.2, minimumStock: 7 },
    { productId: "pa-platano", tenantId: "sucursal-a", onHand: 0, reserved: 0, minimumStock: 6 },
    { productId: "pb-manzana", tenantId: "sucursal-b", onHand: 26, reserved: 4, minimumStock: 8 },
    { productId: "pb-naranja", tenantId: "sucursal-b", onHand: 4.5, reserved: 1, minimumStock: 9 },
    { productId: "pb-zanahoria", tenantId: "sucursal-b", onHand: 21.75, reserved: 2.5, minimumStock: 7 },
    { productId: "pb-arroz", tenantId: "sucursal-b", onHand: 35, reserved: 6, minimumStock: 12 },
    { productId: "pb-huevo", tenantId: "sucursal-b", onHand: 18, reserved: 3, minimumStock: 8 },
    { productId: "pb-pollo", tenantId: "sucursal-b", onHand: 14.25, reserved: 2.5, minimumStock: 6 },
    { productId: "pb-res", tenantId: "sucursal-b", onHand: 7.8, reserved: 1.8, minimumStock: 5 },
    { productId: "pb-leche", tenantId: "sucursal-b", onHand: 0, reserved: 0, minimumStock: 8 },
  ];

  const movements: StockMovement[] = [
    { id: "am-001", tenantId: "sucursal-a", productId: "pa-mango", productName: "Mango ataúlfo", type: "entry", quantity: 12, before: 12.5, after: 24.5, reason: "Recepción de proveedor", createdAt: `${dateKey}T08:20:00`, user: "Admin Sucursal A" },
    { id: "am-002", tenantId: "sucursal-a", productId: "pa-aguacate", productName: "Aguacate Hass", type: "exit", quantity: 3, before: 9.75, after: 6.75, reason: "Merma por producto maduro", createdAt: `${dateKey}T07:45:00`, user: "Admin Sucursal A" },
    { id: "am-003", tenantId: "sucursal-a", productId: "pa-pollo", productName: "Pechuga de pollo", type: "adjustment", quantity: 0.4, before: 18, after: 18.4, reason: "Ajuste de báscula al recibir", createdAt: `${dateKey}T07:10:00`, user: "Admin Sucursal A" },
    { id: "bm-001", tenantId: "sucursal-b", productId: "pb-naranja", productName: "Naranja para jugo", type: "exit", quantity: 2.5, before: 7, after: 4.5, reason: "Selección y merma de fruta", createdAt: `${dateKey}T09:05:00`, user: "Admin Sucursal B" },
    { id: "bm-002", tenantId: "sucursal-b", productId: "pb-arroz", productName: "Arroz extra", type: "entry", quantity: 15, before: 20, after: 35, reason: "Reposición de despensa", createdAt: `${dateKey}T08:05:00`, user: "Admin Sucursal B" },
    { id: "bm-003", tenantId: "sucursal-b", productId: "pb-res", productName: "Bistec de res", type: "adjustment", quantity: 0.3, before: 7.5, after: 7.8, reason: "Verificación de peso de apertura", createdAt: `${dateKey}T07:25:00`, user: "Admin Sucursal B" },
  ];

  return { categories, products, inventory, movements };
}

export function getInventoryState(record: InventoryRecord) {
  const available = Math.max(0, record.onHand - record.reserved);
  if (available <= 0) return { available, key: "out" as const, label: "Agotado" };
  if (available <= record.minimumStock) return { available, key: "low" as const, label: "Stock bajo" };
  return { available, key: "available" as const, label: "Disponible" };
}



const categoryUnitFallback: Record<string, AdminSaleUnit> = {
  kg: "kg", g: "g", pieza: "piece", manojo: "bunch", litro: "liter",
  docena: "dozen", "charola · 500 g": "package", "bolsa · 1 kg": "package", "250 g": "package",
};

/** Shared admin view generated from the same public Product records used by the storefront. */
export function createMockCatalog(dateKey: string): AdminCatalogData {
  const legacy = createLegacyMockCatalog(dateKey);
  const categories: AdminCategory[] = tenants.flatMap((tenant) => tenant.categories.map((category) => ({
    id: `${tenant.id === "sucursal-a" ? "a" : "b"}-${category.id}`,
    tenantId: tenant.id,
    name: category.name,
  })));
  const legacyByName = new Map(legacy.products.map((product) => [`${product.tenantId}:${product.name.toLocaleLowerCase("es-MX")}`, product]));
  const canonicalProducts = tenants.flatMap((tenant) => getTenantProducts(tenant.id));
  const products: AdminProduct[] = canonicalProducts.map((product) => {
    const previous = legacyByName.get(`${product.tenantId}:${product.name.toLocaleLowerCase("es-MX")}`);
    const categoryId = `${product.tenantId === "sucursal-a" ? "a" : "b"}-${product.category}`;
    const inferredUnit = categoryUnitFallback[product.unit] ?? "piece";
    return {
      ...product,
      sku: previous?.sku ?? `${product.tenantId === "sucursal-a" ? "A" : "B"}-DEMO-${product.id.toUpperCase()}`,
      categoryId,
      saleUnit: previous?.unit ?? inferredUnit,
      purchaseCost: previous?.purchaseCost ?? 0,
      minimumSale: previous?.minimumSale ?? 1,
      increment: previous?.increment ?? 1,
      status: previous?.status ?? "active",
      ...(previous && previous.price !== product.price ? { legacyAdminPrice: previous.price } : {}),
      ...(previous ? { legacyProductId: previous.id } : {}),
    };
  });
  const publicInventory = canonicalProducts.map((product): InventoryRecord => {
    const legacyRecord = legacy.inventory.find((record) => record.tenantId === product.tenantId && legacy.products.find((candidate) => candidate.id === record.productId)?.name === product.name);
    const stock = tenantInventory[product.tenantId][product.id];
    return legacyRecord
      ? { ...legacyRecord, productId: product.id }
      : { productId: product.id, tenantId: product.tenantId, onHand: stock ?? 0, reserved: 0, minimumStock: 0 };
  });
  const idMap = new Map(legacy.products.map((oldProduct) => {
    const product = canonicalProducts.find((item) => item.tenantId === oldProduct.tenantId && item.name.toLocaleLowerCase("es-MX") === oldProduct.name.toLocaleLowerCase("es-MX"));
    return [oldProduct.id, product?.id ?? oldProduct.id];
  }));
  const movements = legacy.movements.map((movement) => ({ ...movement, productId: idMap.get(movement.productId) ?? movement.productId }));
  return { categories, products, inventory: publicInventory, movements };
}
