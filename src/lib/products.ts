import { demoTenants } from "@/src/features/tenants/demo";
import { resolveDemoTenant } from "@/src/features/tenants/resolve";
import type { StoreCategory, Tenant, TenantId } from "@/src/features/tenants/types";

export type { StoreCategory, Tenant, TenantId } from "@/src/features/tenants/types";
export const tenants = demoTenants;

export interface Product {
  id: string;
  tenantId: TenantId;
  name: string;
  price: number;
  unit: string;
  description: string;
  image: string;
  category: string;
  badge?: string;
  previousPrice?: number;
}

const photo = (id: string, width = 900) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85`;

export const products: Product[] = [
  { id: "a-mango", tenantId: "sucursal-a", name: "Mango ataúlfo", price: 48, unit: "kg", description: "Mango dulce y aromático, listo para disfrutar.", image: photo("photo-1553279768-865429fa0078"), category: "frutas", badge: "De temporada" },
  { id: "a-fresa", tenantId: "sucursal-a", name: "Fresa seleccionada", price: 52, unit: "charola · 500 g", description: "Fresas frescas, firmes y llenas de sabor.", image: photo("photo-1464965911861-746a04b4bca6"), category: "frutas", badge: "Favorita" },
  { id: "a-aguacate", tenantId: "sucursal-a", name: "Aguacate Hass", price: 72, unit: "kg", description: "En su punto para guacamole, tostadas y ensaladas.", image: photo("photo-1523049673857-eb18f1d7b578"), category: "verduras" },
  { id: "a-jitomate", tenantId: "sucursal-a", name: "Jitomate saladet", price: 28, unit: "kg", description: "Jitomate rojo y jugoso para cocinar todos los días.", image: photo("photo-1546094096-0df4bcaaa337"), category: "verduras" },
  { id: "a-espinaca", tenantId: "sucursal-a", name: "Espinaca baby", price: 24, unit: "manojo", description: "Hojas tiernas, lavadas y listas para tu ensalada.", image: photo("photo-1576045057995-568f588f82fb"), category: "verduras" },
  { id: "a-pollo", tenantId: "sucursal-a", name: "Pechuga de pollo", price: 149, unit: "kg", description: "Pechuga fresca, limpia y sin piel.", image: photo("photo-1604503468506-a8da13d82791"), category: "polleria", badge: "Fresco del día" },
  { id: "a-muslo", tenantId: "sucursal-a", name: "Pierna y muslo", price: 88, unit: "kg", description: "Un corte jugoso para compartir en familia.", image: photo("photo-1587593810167-a84920ea0781"), category: "polleria", badge: "Fresco del día" },
  { id: "a-platano", tenantId: "sucursal-a", name: "Plátano Chiapas", price: 26, unit: "kg", description: "Dulce, suave y perfecto para el desayuno.", image: photo("photo-1571771894821-ce9b6c11b08e"), category: "frutas" },

  { id: "b-manzana", tenantId: "sucursal-b", name: "Manzana gala", price: 46, unit: "kg", description: "Crujiente, dulce y cultivada con cuidado.", image: photo("photo-1560806887-1e4cd0b6cbd6"), category: "frutas", badge: "De temporada" },
  { id: "b-naranja", tenantId: "sucursal-b", name: "Naranja para jugo", price: 38, unit: "kg", description: "Jugosa y llena de sabor para empezar el día.", image: photo("photo-1547514701-42782101795e"), category: "frutas", badge: "De temporada" },
  { id: "b-zanahoria", tenantId: "sucursal-b", name: "Zanahoria fresca", price: 21, unit: "kg", description: "Dulce y fresca, ideal para guisos y ensaladas.", image: photo("photo-1445282768818-728615cc910a"), category: "verduras" },
  { id: "b-brocoli", tenantId: "sucursal-b", name: "Brócoli", price: 34, unit: "pieza", description: "Brócoli verde y firme, seleccionado cada mañana.", image: photo("photo-1459411621453-7b03977f4bfc"), category: "verduras" },
  { id: "b-arroz", tenantId: "sucursal-b", name: "Arroz extra", price: 29, unit: "bolsa · 1 kg", description: "Grano seleccionado que queda suave y esponjoso.", image: photo("photo-1586201375761-83865001e31c"), category: "abarrotes", badge: "De la despensa" },
  { id: "b-huevo", tenantId: "sucursal-b", name: "Huevo blanco", price: 48, unit: "docena", description: "Huevo fresco de tamaño grande.", image: photo("photo-1506976785307-8732e854ad03"), category: "abarrotes" },
  { id: "b-pollo", tenantId: "sucursal-b", name: "Pollo entero", price: 92, unit: "kg", description: "Pollo fresco, limpio y listo para cocinar.", image: photo("photo-1604503468506-a8da13d82791"), category: "polleria", badge: "Fresco del día" },
  { id: "b-res", tenantId: "sucursal-b", name: "Bistec de res", price: 198, unit: "kg", description: "Corte suave para asar o preparar a la plancha.", image: photo("photo-1607623814075-e51df1bdc82f"), category: "carniceria", badge: "Corte del día" },
  { id: "b-leche", tenantId: "sucursal-b", name: "Leche entera", price: 31, unit: "litro", description: "Leche fresca para toda la familia.", image: photo("photo-1550583724-b2692b85b150"), category: "lacteos" },
  { id: "b-queso", tenantId: "sucursal-b", name: "Queso panela", price: 56, unit: "250 g", description: "Suave y fresco, ideal para acompañar tus platillos.", image: photo("photo-1486297678162-eb2a19b0a32d"), category: "lacteos", badge: "Favorito" },
  { id: "b-calabaza", tenantId: "sucursal-b", name: "Calabacita italiana", price: 30, unit: "kg", description: "Tierna y versátil para tus recetas favoritas.", image: photo("photo-1563252722-6434563a985d"), category: "temporada" },
];

export function getTenant(slugOrLegacyId: string) {
  return resolveDemoTenant(slugOrLegacyId);
}

export function getTenantProducts(id: TenantId) {
  return products.filter((product) => product.tenantId === id);
}

export function getProduct(id: string) {
  return products.find((product) => product.id === id);
}

export function getTenantProduct(slugOrLegacyId: string, productId: string) {
  const tenant = getTenant(slugOrLegacyId);
  return tenant ? products.find((product) => product.id === productId && product.tenantId === tenant.id) : undefined;
}


// Existencias de ejemplo independientes por sucursal; no se descuentan en esta versión visual.
export const tenantInventory: Record<TenantId, Record<string, number>> = {
  "sucursal-a": {
    "a-mango": 18, "a-fresa": 11, "a-aguacate": 24, "a-jitomate": 35,
    "a-espinaca": 13, "a-pollo": 16, "a-muslo": 21, "a-platano": 29,
  },
  "sucursal-b": {
    "b-manzana": 26, "b-naranja": 32, "b-zanahoria": 19, "b-brocoli": 14,
    "b-arroz": 40, "b-huevo": 22, "b-pollo": 17, "b-res": 12,
    "b-leche": 28, "b-queso": 9, "b-calabaza": 16,
  },
};
