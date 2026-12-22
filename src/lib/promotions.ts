import type { TenantId, Product, StoreCategory } from "@/src/lib/products";
import { resolveDemoTenant } from "@/src/features/tenants/resolve";

export type PromotionType =
  | "percentage"
  | "fixed"
  | "special_price"
  | "two_for_one"
  | "bundle"
  | "volume"
  | "coupon";

export type PromotionStatus = "draft" | "scheduled" | "active" | "paused" | "finished";

export interface Promotion {
  id: string;
  tenantId: TenantId;
  name: string;
  description: string;
  image: string;
  type: PromotionType;
  value: number;
  productIds: string[];
  categoryIds: string[];
  startsAt: string;
  endsAt: string;
  minimumPurchase: number;
  usageLimit: number | null;
  usagePerCustomer: number | null;
  accumulable: boolean;
  status: PromotionStatus;
  uses: number;
  minimumQuantity?: number;
  couponCode?: string;
}

export interface ProductPromotionDisplay {
  promotion: Promotion;
  originalPrice: number;
  promotionalPrice?: number;
  discountPercent?: number;
  badge: string;
  condition?: string;
  endsAt: string;
  appliesAtSingleUnit: boolean;
}

export const promotionTypeLabels: Record<PromotionType, string> = {
  percentage: "Porcentaje de descuento",
  fixed: "Descuento de cantidad fija",
  special_price: "Precio especial",
  two_for_one: "2x1",
  bundle: "Combo",
  volume: "Descuento por volumen",
  coupon: "Cupón promocional",
};

export const promotionStatusLabels: Record<PromotionStatus, string> = {
  draft: "Borrador",
  scheduled: "Programada",
  active: "Activa",
  paused: "Pausada",
  finished: "Finalizada",
};

const STORAGE_KEY = "lahuerta-promotions-v1";

export function createMockPromotions(): Promotion[] {
  return [
    {
      id: "promo-a-mango",
      tenantId: "sucursal-a",
      name: "Mango de temporada",
      description: "Aprovecha el mango ataúlfo seleccionado de esta semana.",
      image: "https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=900&q=80",
      type: "percentage",
      value: 18.75,
      productIds: ["a-mango"],
      categoryIds: [],
      startsAt: "2026-12-01T00:00:00.000Z",
      endsAt: "2027-01-01T06:00:00.000Z",
      minimumPurchase: 0,
      usageLimit: 500,
      usagePerCustomer: 5,
      accumulable: false,
      status: "active",
      uses: 38,
    },
    {
      id: "promo-a-aguacate",
      tenantId: "sucursal-a",
      name: "Aguacate a buen precio",
      description: "Precio especial en aguacate Hass de la sucursal.",
      image: "https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?auto=format&fit=crop&w=900&q=80",
      type: "fixed",
      value: 8,
      productIds: ["a-aguacate"],
      categoryIds: [],
      startsAt: "2026-12-03T06:00:00.000Z",
      endsAt: "2026-12-20T06:00:00.000Z",
      minimumPurchase: 0,
      usageLimit: 250,
      usagePerCustomer: 3,
      accumulable: false,
      status: "active",
      uses: 62,
    },
    {
      id: "promo-a-muslo",
      tenantId: "sucursal-a",
      name: "Pierna y muslo en oferta",
      description: "Ahorra en este corte fresco de la pollería.",
      image: "https://images.unsplash.com/photo-1587593810167-a84920ea0781?auto=format&fit=crop&w=900&q=80",
      type: "fixed",
      value: 10,
      productIds: ["a-muslo"],
      categoryIds: [],
      startsAt: "2026-12-05T06:00:00.000Z",
      endsAt: "2026-12-18T06:00:00.000Z",
      minimumPurchase: 0,
      usageLimit: 180,
      usagePerCustomer: 4,
      accumulable: false,
      status: "active",
      uses: 21,
    },
    {
      id: "promo-a-fresa-2x1",
      tenantId: "sucursal-a",
      name: "Doble fresa",
      description: "Lleva dos charolas de fresa y paga una.",
      image: "https://images.unsplash.com/photo-1464965911861-746a04b4bca6?auto=format&fit=crop&w=900&q=80",
      type: "two_for_one",
      value: 0,
      productIds: ["a-fresa"],
      categoryIds: [],
      startsAt: "2026-12-10T06:00:00.000Z",
      endsAt: "2026-12-22T06:00:00.000Z",
      minimumPurchase: 0,
      usageLimit: 100,
      usagePerCustomer: 2,
      accumulable: false,
      status: "scheduled",
      uses: 0,
      minimumQuantity: 2,
    },
    {
      id: "promo-a-cupon",
      tenantId: "sucursal-a",
      name: "Cupón de bienvenida",
      description: "Un descuento de bienvenida para clientes de La Huerta.",
      image: "",
      type: "coupon",
      value: 10,
      productIds: [],
      categoryIds: ["frutas", "verduras"],
      startsAt: "2026-12-01T06:00:00.000Z",
      endsAt: "2027-01-01T06:00:00.000Z",
      minimumPurchase: 150,
      usageLimit: 300,
      usagePerCustomer: 1,
      accumulable: false,
      status: "draft",
      uses: 0,
      couponCode: "HUERTA10",
    },
    {
      id: "promo-b-naranja",
      tenantId: "sucursal-b",
      name: "Naranja para jugo",
      description: "Ahorro en naranja jugosa para tus desayunos.",
      image: "https://images.unsplash.com/photo-1547514701-42782101795e?auto=format&fit=crop&w=900&q=80",
      type: "fixed",
      value: 6,
      productIds: ["b-naranja"],
      categoryIds: [],
      startsAt: "2026-12-01T06:00:00.000Z",
      endsAt: "2027-01-01T06:00:00.000Z",
      minimumPurchase: 0,
      usageLimit: 450,
      usagePerCustomer: 6,
      accumulable: false,
      status: "active",
      uses: 117,
    },
    {
      id: "promo-b-volumen",
      tenantId: "sucursal-b",
      name: "Lleva más zanahoria",
      description: "Ahorra al comprar tres kilos o más de zanahoria.",
      image: "https://images.unsplash.com/photo-1445282768818-728615cc910a?auto=format&fit=crop&w=900&q=80",
      type: "volume",
      value: 12,
      productIds: ["b-zanahoria"],
      categoryIds: [],
      startsAt: "2026-12-01T06:00:00.000Z",
      endsAt: "2027-01-01T06:00:00.000Z",
      minimumPurchase: 0,
      usageLimit: 160,
      usagePerCustomer: 4,
      accumulable: false,
      status: "active",
      uses: 29,
      minimumQuantity: 3,
    },
    {
      id: "promo-b-canasta",
      tenantId: "sucursal-b",
      name: "Combo para la semana",
      description: "Una combinación de productos esenciales para la despensa.",
      image: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&q=80",
      type: "bundle",
      value: 72,
      productIds: ["b-arroz", "b-huevo"],
      categoryIds: [],
      startsAt: "2026-12-12T06:00:00.000Z",
      endsAt: "2027-01-01T06:00:00.000Z",
      minimumPurchase: 0,
      usageLimit: 90,
      usagePerCustomer: 2,
      accumulable: false,
      status: "scheduled",
      uses: 0,
      minimumQuantity: 2,
    },
  ];
}

function migrateStoredPromotion(value: unknown): Promotion | undefined {
  if (!value || typeof value !== "object") return undefined;
  const record = value as Record<string, unknown>;
  const legacyTenantKey = typeof record.tenantId === "string" ? record.tenantId : typeof record.branchId === "string" ? record.branchId : "";
  const tenant = resolveDemoTenant(legacyTenantKey);
  if (!tenant || typeof record.id !== "string" || typeof record.name !== "string") return undefined;
  const fields = { ...record };
  delete fields.branchId;
  return { ...fields, tenantId: tenant.id } as unknown as Promotion;
}

export function loadPromotions(): Promotion[] {
  if (typeof window === "undefined") return createMockPromotions();
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) return createMockPromotions();
    const parsed: unknown = JSON.parse(stored);
    if (!Array.isArray(parsed)) return createMockPromotions();
    if (parsed.length === 0) return [];
    const migrated = parsed.map(migrateStoredPromotion).filter((item): item is Promotion => item !== undefined);
    return migrated.length ? migrated : createMockPromotions();
  } catch {
    return createMockPromotions();
  }
}

export function savePromotions(promotions: Promotion[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(promotions));
    window.dispatchEvent(new Event("lahuerta-promotions-updated"));
  } catch {
    // La interfaz continúa funcionando con el estado de esta sesión si el navegador bloquea el almacenamiento.
  }
}

export function getPromotionStatus(promotion: Promotion, now = new Date()): PromotionStatus {
  if (promotion.status === "draft" || promotion.status === "paused") return promotion.status;
  if (promotion.status === "finished" || (promotion.usageLimit !== null && promotion.uses >= promotion.usageLimit)) return "finished";
  const start = new Date(promotion.startsAt).getTime();
  const end = new Date(promotion.endsAt).getTime();
  if (now.getTime() >= end) return "finished";
  if (now.getTime() < start) return "scheduled";
  return "active";
}

export function getLivePromotions(promotions: Promotion[], tenantId: TenantId, now = new Date()) {
  return promotions.filter((promotion) =>
    promotion.tenantId === tenantId &&
    getPromotionStatus(promotion, now) === "active" &&
    (promotion.usageLimit === null || promotion.uses < promotion.usageLimit)
  );
}

export function getPromotionParticipants(promotion: Promotion, products: Product[], categories: StoreCategory[]) {
  const productNames = promotion.productIds
    .map((id) => products.find((product) => product.id === id)?.name)
    .filter((name): name is string => Boolean(name));
  const categoryNames = promotion.categoryIds
    .map((id) => categories.find((category) => category.id === id)?.name)
    .filter((name): name is string => Boolean(name));
  return [...productNames, ...categoryNames];
}

export function getProductPromotionDisplay(product: Product, promotions: Promotion[], now = new Date()): ProductPromotionDisplay | null {
  const originalPrice = product.price;
  const applicable = getLivePromotions(promotions, product.tenantId, now).filter((promotion) =>
    promotion.productIds.includes(product.id) || promotion.categoryIds.includes(product.category)
  );
  if (!applicable.length) return null;

  const directPricePromotions = applicable.filter((promotion) => promotion.type !== "bundle" && promotion.type !== "coupon");
  if (!directPricePromotions.length) {
    const promotion = applicable.find((item) => item.type === "coupon") ?? applicable[0];
    const condition = promotion.type === "coupon"
      ? "Usa " + (promotion.couponCode ?? "el cupón") + " para obtener " + promotion.value + "% de descuento" + (promotion.minimumPurchase > 0 ? " en compras desde $" + promotion.minimumPurchase.toFixed(2) + "." : ".")
      : "Combo completo por $" + promotion.value.toFixed(2) + ".";
    return { promotion, originalPrice, badge: promotion.name, condition, endsAt: promotion.endsAt, appliesAtSingleUnit: false };
  }

  const candidates = directPricePromotions.map((promotion) => {
    const previewQuantity = promotion.minimumQuantity ?? (promotion.type === "two_for_one" ? 2 : 1);
    let promotionalPrice = originalPrice;
    if (promotion.type === "percentage" || promotion.type === "volume") promotionalPrice = originalPrice * (1 - promotion.value / 100);
    else if (promotion.type === "fixed") promotionalPrice = Math.max(0, originalPrice - promotion.value);
    else if (promotion.type === "special_price") promotionalPrice = Math.min(originalPrice, promotion.value);
    else if (promotion.type === "two_for_one") promotionalPrice = originalPrice / 2;
    const condition = promotion.type === "two_for_one"
      ? "Precio promedio al llevar 2."
      : promotion.type === "volume"
        ? "Desde " + previewQuantity + " unidades."
        : promotion.minimumPurchase > 0
          ? "En compras desde $" + promotion.minimumPurchase.toFixed(2) + "."
          : undefined;
    const appliesAtSingleUnit = !["two_for_one", "volume"].includes(promotion.type) && !promotion.minimumPurchase;
    return { promotion, promotionalPrice: Math.max(0, promotionalPrice), discount: Math.max(0, originalPrice - promotionalPrice), condition, appliesAtSingleUnit };
  });

  const sortedCandidates = candidates.sort((a, b) => b.discount - a.discount);
  const hasNonAccumulable = sortedCandidates.some((candidate) => !candidate.promotion.accumulable);
  const chosen = hasNonAccumulable ? [sortedCandidates[0]] : sortedCandidates;
  let finalPrice = originalPrice;
  if (hasNonAccumulable) {
    finalPrice = chosen[0].promotionalPrice;
  } else {
    for (const candidate of chosen) {
      const promotion = candidate.promotion;
      if (promotion.type === "percentage" || promotion.type === "volume") finalPrice *= 1 - promotion.value / 100;
      else if (promotion.type === "fixed") finalPrice = Math.max(0, finalPrice - promotion.value);
      else if (promotion.type === "special_price") finalPrice = Math.min(finalPrice, promotion.value);
      else if (promotion.type === "two_for_one") finalPrice /= 2;
    }
  }
  const best = chosen[0];
  const discountPercent = originalPrice > 0 ? Math.round((1 - finalPrice / originalPrice) * 100) : 0;
  return {
    promotion: best.promotion,
    originalPrice,
    promotionalPrice: finalPrice < originalPrice ? finalPrice : undefined,
    discountPercent: discountPercent > 0 ? discountPercent : undefined,
    badge: best.promotion.name,
    condition: best.condition,
    endsAt: best.promotion.endsAt,
    appliesAtSingleUnit: best.appliesAtSingleUnit && chosen.length === 1,
  };
}


export interface PromotionCartLine {
  product: Product;
  quantity: number;
}

export function calculatePromotionalUnitPrice(
  product: Product,
  quantity: number,
  cartLines: PromotionCartLine[],
  promotions: Promotion[],
  now = new Date(),
) {
  const basePrice = product.price;
  const tenantLines = cartLines.filter((line) => line.product.tenantId === product.tenantId);
  const cartSubtotal = tenantLines.reduce((sum, line) => sum + line.product.price * line.quantity, 0);
  const available = getLivePromotions(promotions, product.tenantId, now).filter((promotion) =>
    promotion.type !== "coupon" &&
    (promotion.productIds.includes(product.id) || promotion.categoryIds.includes(product.category)) &&
    cartSubtotal >= promotion.minimumPurchase
  );

  const bundleSavings = (promotion: Promotion) => {
    const participants = promotion.productIds.map((id) => tenantLines.find((line) => line.product.id === id));
    if (participants.length < 2 || participants.some((line) => !line || line.quantity < 1)) return 0;
    if (participants.reduce((sum, line) => sum + (line?.quantity ?? 0), 0) < (promotion.minimumQuantity ?? participants.length)) return 0;
    const baseTotal = participants.reduce((sum, line) => sum + (line?.product.price ?? 0), 0);
    return Math.max(0, baseTotal - promotion.value);
  };
  const applicable = available.filter((promotion) => {
    if (promotion.type === "volume") return quantity >= (promotion.minimumQuantity ?? 2);
    if (promotion.type === "two_for_one") return quantity >= 2;
    if (promotion.type === "bundle") return promotion.productIds.includes(product.id) && bundleSavings(promotion) > 0;
    return true;
  });
  if (!applicable.length) return basePrice;

  const priceAfter = (promotion: Promotion, currentPrice: number) => {
    if (promotion.type === "percentage" || promotion.type === "volume") return currentPrice * (1 - promotion.value / 100);
    if (promotion.type === "fixed") return Math.max(0, currentPrice - promotion.value);
    if (promotion.type === "special_price") return Math.min(currentPrice, promotion.value);
    if (promotion.type === "two_for_one") return currentPrice * (Math.ceil(quantity / 2) / quantity);
    if (promotion.type === "bundle") {
      const participants = promotion.productIds.map((id) => tenantLines.find((line) => line.product.id === id));
      const baseTotal = participants.reduce((sum, line) => sum + (line?.product.price ?? 0), 0);
      const share = baseTotal > 0 ? bundleSavings(promotion) * (basePrice / baseTotal) : 0;
      return Math.max(0, currentPrice - share / quantity);
    }
    return currentPrice;
  };

  const sorted = [...applicable].sort((a, b) => priceAfter(a, basePrice) - priceAfter(b, basePrice));
  const hasNonAccumulable = sorted.some((promotion) => !promotion.accumulable);
  const selected = hasNonAccumulable ? [sorted[0]] : sorted;
  return Math.max(0, selected.reduce((price, promotion) => priceAfter(promotion, price), basePrice));
}

export function toDateTimeLocal(value: string) {
  const date = new Date(value);
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}
