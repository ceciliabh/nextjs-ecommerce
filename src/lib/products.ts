export type BranchId = "sucursal-a" | "sucursal-b";

export interface StoreCategory {
  id: string;
  name: string;
  image: string;
  description: string;
}

export interface Branch {
  id: BranchId;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  image: string;
  address: string;
  phone: string;
  hours: string;
  categories: StoreCategory[];
}

export interface Product {
  id: string;
  branchId: BranchId;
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

export const branches: Branch[] = [
  {
    id: "sucursal-a",
    name: "La Huerta · Sucursal A",
    shortName: "Sucursal A",
    tagline: "Verdulería & pollería",
    description:
      "Frutas y verduras de temporada, más pollo fresco preparado con cuidado todos los días.",
    image: photo("photo-1542838132-92c53300491e", 1400),
    address: "Av. Las Flores 184, Col. Jardines",
    phone: "55 4820 1635",
    hours: "Lun–Sáb · 8:00 a 19:00",
    categories: [
      { id: "frutas", name: "Frutas", image: photo("photo-1610832958506-aa56368176cf"), description: "Dulces y de temporada" },
      { id: "verduras", name: "Verduras", image: photo("photo-1540420773420-3366772f4999"), description: "Frescas para tu mesa" },
      { id: "polleria", name: "Pollería", image: photo("photo-1604503468506-a8da13d82791"), description: "Corte fresco del día" },
    ],
  },
  {
    id: "sucursal-b",
    name: "La Huerta · Sucursal B",
    shortName: "Sucursal B",
    tagline: "Tu mercado de todos los días",
    description:
      "Todo lo de la huerta, pollo y carne fresca, lácteos, abarrotes y sabores de temporada.",
    image: photo("photo-1604719312566-8912e9c8a213", 1400),
    address: "Calle del Mercado 52, Col. Centro",
    phone: "55 4820 2187",
    hours: "Lun–Dom · 7:30 a 20:00",
    categories: [
      { id: "frutas", name: "Frutas", image: photo("photo-1610832958506-aa56368176cf"), description: "Dulces y de temporada" },
      { id: "verduras", name: "Verduras", image: photo("photo-1540420773420-3366772f4999"), description: "Frescas para tu mesa" },
      { id: "abarrotes", name: "Abarrotes", image: photo("photo-1604719312566-8912e9c8a213"), description: "Lo esencial de la despensa" },
      { id: "polleria", name: "Pollería", image: photo("photo-1604503468506-a8da13d82791"), description: "Corte fresco del día" },
      { id: "carniceria", name: "Carnicería", image: photo("photo-1607623814075-e51df1bdc82f"), description: "Cortes seleccionados" },
      { id: "lacteos", name: "Lácteos", image: photo("photo-1550583724-b2692b85b150"), description: "Frescos para cada día" },
      { id: "temporada", name: "De temporada", image: photo("photo-1547514701-42782101795e"), description: "Algo rico y diferente" },
    ],
  },
];

export const products: Product[] = [
  { id: "a-mango", branchId: "sucursal-a", name: "Mango ataúlfo", price: 39, unit: "kg", description: "Mango dulce y aromático, listo para disfrutar.", image: photo("photo-1553279768-865429fa0078"), category: "frutas", badge: "De temporada", previousPrice: 48 },
  { id: "a-fresa", branchId: "sucursal-a", name: "Fresa seleccionada", price: 52, unit: "charola · 500 g", description: "Fresas frescas, firmes y llenas de sabor.", image: photo("photo-1464965911861-746a04b4bca6"), category: "frutas", badge: "Favorita" },
  { id: "a-aguacate", branchId: "sucursal-a", name: "Aguacate Hass", price: 64, unit: "kg", description: "En su punto para guacamole, tostadas y ensaladas.", image: photo("photo-1523049673857-eb18f1d7b578"), category: "verduras", badge: "Buen precio", previousPrice: 72 },
  { id: "a-jitomate", branchId: "sucursal-a", name: "Jitomate saladet", price: 28, unit: "kg", description: "Jitomate rojo y jugoso para cocinar todos los días.", image: photo("photo-1546094096-0df4bcaaa337"), category: "verduras" },
  { id: "a-espinaca", branchId: "sucursal-a", name: "Espinaca baby", price: 24, unit: "manojo", description: "Hojas tiernas, lavadas y listas para tu ensalada.", image: photo("photo-1576045057995-568f588f82fb"), category: "verduras" },
  { id: "a-pollo", branchId: "sucursal-a", name: "Pechuga de pollo", price: 149, unit: "kg", description: "Pechuga fresca, limpia y sin piel.", image: photo("photo-1604503468506-a8da13d82791"), category: "polleria", badge: "Fresco del día" },
  { id: "a-muslo", branchId: "sucursal-a", name: "Pierna y muslo", price: 78, unit: "kg", description: "Un corte jugoso para compartir en familia.", image: photo("photo-1587593810167-a84920ea0781"), category: "polleria", badge: "Ahorra $10", previousPrice: 88 },
  { id: "a-platano", branchId: "sucursal-a", name: "Plátano Chiapas", price: 26, unit: "kg", description: "Dulce, suave y perfecto para el desayuno.", image: photo("photo-1571771894821-ce9b6c11b08e"), category: "frutas" },

  { id: "b-manzana", branchId: "sucursal-b", name: "Manzana gala", price: 46, unit: "kg", description: "Crujiente, dulce y cultivada con cuidado.", image: photo("photo-1560806887-1e4cd0b6cbd6"), category: "frutas", badge: "De temporada" },
  { id: "b-naranja", branchId: "sucursal-b", name: "Naranja para jugo", price: 32, unit: "kg", description: "Jugosa y llena de sabor para empezar el día.", image: photo("photo-1547514701-42782101795e"), category: "frutas", badge: "Ahorra $6", previousPrice: 38 },
  { id: "b-zanahoria", branchId: "sucursal-b", name: "Zanahoria fresca", price: 21, unit: "kg", description: "Dulce y fresca, ideal para guisos y ensaladas.", image: photo("photo-1445282768818-728615cc910a"), category: "verduras" },
  { id: "b-brocoli", branchId: "sucursal-b", name: "Brócoli", price: 34, unit: "pieza", description: "Brócoli verde y firme, seleccionado cada mañana.", image: photo("photo-1459411621453-7b03977f4bfc"), category: "verduras" },
  { id: "b-arroz", branchId: "sucursal-b", name: "Arroz extra", price: 29, unit: "bolsa · 1 kg", description: "Grano seleccionado que queda suave y esponjoso.", image: photo("photo-1586201375761-83865001e31c"), category: "abarrotes", badge: "De la despensa" },
  { id: "b-huevo", branchId: "sucursal-b", name: "Huevo blanco", price: 48, unit: "docena", description: "Huevo fresco de tamaño grande.", image: photo("photo-1506976785307-8732e854ad03"), category: "abarrotes" },
  { id: "b-pollo", branchId: "sucursal-b", name: "Pollo entero", price: 92, unit: "kg", description: "Pollo fresco, limpio y listo para cocinar.", image: photo("photo-1604503468506-a8da13d82791"), category: "polleria", badge: "Fresco del día" },
  { id: "b-res", branchId: "sucursal-b", name: "Bistec de res", price: 198, unit: "kg", description: "Corte suave para asar o preparar a la plancha.", image: photo("photo-1607623814075-e51df1bdc82f"), category: "carniceria", badge: "Corte del día" },
  { id: "b-leche", branchId: "sucursal-b", name: "Leche entera", price: 31, unit: "litro", description: "Leche fresca para toda la familia.", image: photo("photo-1550583724-b2692b85b150"), category: "lacteos" },
  { id: "b-queso", branchId: "sucursal-b", name: "Queso panela", price: 56, unit: "250 g", description: "Suave y fresco, ideal para acompañar tus platillos.", image: photo("photo-1486297678162-eb2a19b0a32d"), category: "lacteos", badge: "Favorito" },
  { id: "b-calabaza", branchId: "sucursal-b", name: "Calabacita italiana", price: 30, unit: "kg", description: "Tierna y versátil para tus recetas favoritas.", image: photo("photo-1563252722-6434563a985d"), category: "temporada" },
];

export function getBranch(id: string) {
  return branches.find((branch) => branch.id === id);
}

export function getBranchProducts(id: BranchId) {
  return products.filter((product) => product.branchId === id);
}

export function getProduct(id: string) {
  return products.find((product) => product.id === id);
}


// Existencias de ejemplo independientes por sucursal; no se descuentan en esta versión visual.
export const branchInventory: Record<BranchId, Record<string, number>> = {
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
