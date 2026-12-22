"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { getProduct, getTenantProduct, tenants, type TenantId, type Product } from "@/src/lib/products";
import { resolveDemoTenant } from "@/src/features/tenants/resolve";
import { calculatePromotionalUnitPrice, createMockPromotions, loadPromotions, type Promotion } from "@/src/lib/promotions";

export interface CartItem extends Product { quantity: number; basePrice: number }
type TenantCarts = Record<TenantId, CartItem[]>;
type StoredCartItem = Product & { quantity: number; basePrice?: number; branchId?: string };
interface CartContextType {
  cart: CartItem[];
  carts: TenantCarts;
  activeTenant: TenantId | null;
  hydrated: boolean;
  setActiveTenant: (tenantId: TenantId) => void;
  addToCart: (product: Product) => void;
  removeFromCart: (id: string, tenantId?: TenantId) => void;
  decreaseQuantity: (id: string, tenantId?: TenantId) => void;
  clearCart: (tenantId: TenantId) => void;
}

const CARTS_KEY = "lahuerta-tenant-carts-v2";
const LEGACY_CARTS_KEY = "lahuerta-carts";
const ACTIVE_TENANT_KEY = "lahuerta-active-tenant";
const LEGACY_ACTIVE_TENANT_KEY = "lahuerta-branch";
const emptyCarts = Object.fromEntries(tenants.map((tenant) => [tenant.id, []])) as unknown as TenantCarts;
const CartContext = createContext<CartContextType | null>(null);

function normalizeCartItem(item: StoredCartItem, tenantId: TenantId): CartItem | null {
  const canonical = getTenantProduct(tenantId, item.id);
  if (!canonical || !Number.isFinite(item.quantity) || item.quantity <= 0) return null;
  const basePrice = Number.isFinite(item.basePrice)
    ? item.basePrice as number
    : item.previousPrice !== undefined && item.previousPrice > item.price ? item.previousPrice : item.price;
  return { ...canonical, price: basePrice, previousPrice: undefined, basePrice, quantity: item.quantity };
}

function repriceCarts(carts: TenantCarts, promotions: Promotion[]): TenantCarts {
  const next = { ...carts };
  for (const tenant of tenants) {
    const tenantItems = (carts[tenant.id] ?? []).map((item) => normalizeCartItem(item, tenant.id)).filter((item): item is CartItem => item !== null);
    const baseLines = tenantItems.map((item) => ({ product: { ...item, price: item.basePrice, previousPrice: undefined }, quantity: item.quantity }));
    next[tenant.id] = tenantItems.map((item) => {
      const product = { ...item, price: item.basePrice, previousPrice: undefined };
      const price = calculatePromotionalUnitPrice(product, item.quantity, baseLines, promotions);
      return { ...item, price, previousPrice: price < item.basePrice ? item.basePrice : undefined };
    });
  }
  return next;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [carts, setCarts] = useState<TenantCarts>(emptyCarts);
  const [promotions, setPromotions] = useState<Promotion[]>(createMockPromotions);
  const [activeTenant, setCurrentTenant] = useState<TenantId | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const storedCarts = localStorage.getItem(CARTS_KEY) ?? localStorage.getItem(LEGACY_CARTS_KEY);
      const storedTenant = localStorage.getItem(ACTIVE_TENANT_KEY) ?? localStorage.getItem(LEGACY_ACTIVE_TENANT_KEY);
      const path = window.location.pathname.split("/").filter(Boolean);
      const routeTenant = ["tienda", "cart", "checkout"].includes(path[0]) ? resolveDemoTenant(path[1] ?? "")?.id : undefined;
      const routeProductId = path[0] === "product" ? path[1] : path[0] === "tienda" && path[2] === "producto" ? path[3] : undefined;
      const routeProductTenant = routeProductId ? getProduct(routeProductId)?.tenantId : undefined;
      if (storedCarts) {
        const parsed = JSON.parse(storedCarts) as Partial<Record<string, StoredCartItem[]>>;
        const next = { ...emptyCarts };
        for (const tenant of tenants) {
          next[tenant.id] = (parsed[tenant.id] ?? parsed[tenant.legacyReferenceId] ?? [])
            .map((item) => normalizeCartItem(item, tenant.id))
            .filter((item): item is CartItem => item !== null);
        }
        // Client-only hydration of persisted demo carts after server markup.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setCarts(next);
      }
      // Read browser storage after hydration to preserve identical server markup.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPromotions(loadPromotions());
      const selectedTenant = routeTenant ?? routeProductTenant ?? resolveDemoTenant(storedTenant ?? "")?.id;
      // Restore the last public tenant selection for client navigation.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (selectedTenant) setCurrentTenant(selectedTenant);
    } catch {
      // Fall back to the typed empty demo state when browser storage is malformed.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCarts(emptyCarts);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPromotions(createMockPromotions());
    }
    // Mark client-only storage hydration complete.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) localStorage.setItem(CARTS_KEY, JSON.stringify(carts));
  }, [carts, hydrated]);

  useEffect(() => {
    const syncPromotions = () => setPromotions(loadPromotions());
    window.addEventListener("storage", syncPromotions);
    window.addEventListener("lahuerta-promotions-updated", syncPromotions);
    return () => {
      window.removeEventListener("storage", syncPromotions);
      window.removeEventListener("lahuerta-promotions-updated", syncPromotions);
    };
  }, []);

  const setActiveTenant = useCallback((tenantId: TenantId) => {
    setCurrentTenant(tenantId);
    localStorage.setItem(ACTIVE_TENANT_KEY, tenantId);
  }, []);

  const repricedCarts = useMemo(() => hydrated ? repriceCarts(carts, promotions) : carts, [carts, promotions, hydrated]);
  const cart = useMemo(() => activeTenant ? repricedCarts[activeTenant] ?? [] : [], [activeTenant, repricedCarts]);

  const addToCart = (requestedProduct: Product) => {
    const product = getTenantProduct(requestedProduct.tenantId, requestedProduct.id);
    if (!product) return;
    setCurrentTenant(product.tenantId);
    setCarts((current) => {
      const items = (current[product.tenantId] ?? []).map((item) => normalizeCartItem(item, product.tenantId)).filter((item): item is CartItem => item !== null);
      const exists = items.some((item) => item.id === product.id);
      const basePrice = product.previousPrice !== undefined && product.previousPrice > product.price ? product.previousPrice : product.price;
      const updated = exists
        ? items.map((item) => item.id === product.id ? { ...item, quantity: item.quantity + 1, basePrice } : item)
        : [...items, { ...product, price: basePrice, previousPrice: undefined, basePrice, quantity: 1 }];
      return { ...current, [product.tenantId]: repriceCarts({ ...current, [product.tenantId]: updated }, promotions)[product.tenantId] };
    });
  };

  const decreaseQuantity = (id: string, tenantId = activeTenant) => {
    if (!tenantId) return;
    setCarts((current) => {
      const remaining = (current[tenantId] ?? []).map((item) => item.id === id ? { ...item, quantity: item.quantity - 1 } : item).filter((item) => item.quantity > 0);
      return repriceCarts({ ...current, [tenantId]: remaining }, promotions);
    });
  };

  const removeFromCart = (id: string, tenantId = activeTenant) => {
    if (!tenantId) return;
    setCarts((current) => repriceCarts({ ...current, [tenantId]: (current[tenantId] ?? []).filter((item) => item.id !== id) }, promotions));
  };

  const clearCart = useCallback((tenantId: TenantId) => {
    setCarts((current) => ({ ...current, [tenantId]: [] }));
  }, []);

  return <CartContext.Provider value={{ cart, carts, activeTenant, hydrated, setActiveTenant, addToCart, removeFromCart, decreaseQuantity, clearCart }}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}
