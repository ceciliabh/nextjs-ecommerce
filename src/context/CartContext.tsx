"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { getProduct, type BranchId, type Product } from "@/src/lib/products";
import { calculatePromotionalUnitPrice, createMockPromotions, loadPromotions, type Promotion } from "@/src/lib/promotions";

export interface CartItem extends Product { quantity: number; basePrice: number }
type BranchCarts = Record<BranchId, CartItem[]>;
interface CartContextType {
  cart: CartItem[];
  carts: BranchCarts;
  activeBranch: BranchId | null;
  hydrated: boolean;
  setActiveBranch: (branch: BranchId) => void;
  addToCart: (product: Product) => void;
  removeFromCart: (id: string, branch?: BranchId) => void;
  decreaseQuantity: (id: string, branch?: BranchId) => void;
  clearCart: (branch: BranchId) => void;
}

const emptyCarts: BranchCarts = { "sucursal-a": [], "sucursal-b": [] };
const CartContext = createContext<CartContextType | null>(null);

function normalizeCartItem(item: Product & { quantity: number; basePrice?: number }): CartItem {
  const basePrice = Number.isFinite(item.basePrice)
    ? item.basePrice as number
    : item.previousPrice !== undefined && item.previousPrice > item.price
      ? item.previousPrice
      : item.price;
  return { ...item, price: basePrice, previousPrice: undefined, basePrice };
}

function repriceCarts(carts: BranchCarts, promotions: Promotion[]): BranchCarts {
  const next = { ...carts };
  for (const branchId of ["sucursal-a", "sucursal-b"] as const) {
    const branchItems = (carts[branchId] ?? []).map(normalizeCartItem);
    const baseLines = branchItems.map((item) => ({
      product: { ...item, price: item.basePrice, previousPrice: undefined },
      quantity: item.quantity,
    }));
    next[branchId] = branchItems.map((item) => {
      const product = { ...item, price: item.basePrice, previousPrice: undefined };
      const price = calculatePromotionalUnitPrice(product, item.quantity, baseLines, promotions);
      return { ...item, price, previousPrice: price < item.basePrice ? item.basePrice : undefined };
    });
  }
  return next;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [carts, setCarts] = useState<BranchCarts>(emptyCarts);
  const [promotions, setPromotions] = useState<Promotion[]>(createMockPromotions);
  const [activeBranch, setCurrentBranch] = useState<BranchId | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const storedCarts = localStorage.getItem("lahuerta-carts");
      const storedBranch = localStorage.getItem("lahuerta-branch");
      const path = window.location.pathname.split("/");
      const scopedRoute = ["tienda", "cart", "checkout"].includes(path[1]);
      const routeBranch = scopedRoute && (path[2] === "sucursal-a" || path[2] === "sucursal-b") ? path[2] : undefined;
      const routeProductBranch = path[1] === "product" ? getProduct(path[2])?.branchId : undefined;
      if (storedCarts) {
        const stored = JSON.parse(storedCarts) as Partial<Record<BranchId, Array<Product & { quantity: number; basePrice?: number }>>>;
        setCarts({
          "sucursal-a": (stored["sucursal-a"] ?? []).map(normalizeCartItem),
          "sucursal-b": (stored["sucursal-b"] ?? []).map(normalizeCartItem),
        });
      }
      setPromotions(loadPromotions());
      const selectedBranch = routeBranch ?? routeProductBranch ?? storedBranch;
      if (selectedBranch === "sucursal-a" || selectedBranch === "sucursal-b") setCurrentBranch(selectedBranch);
    } catch {
      setCarts(emptyCarts);
      setPromotions(createMockPromotions());
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) localStorage.setItem("lahuerta-carts", JSON.stringify(carts));
  }, [carts, hydrated]);

  useEffect(() => {
    if (hydrated) setCarts((current) => repriceCarts(current, promotions));
  }, [promotions, hydrated]);

  useEffect(() => {
    const syncPromotions = () => setPromotions(loadPromotions());
    window.addEventListener("storage", syncPromotions);
    window.addEventListener("lahuerta-promotions-updated", syncPromotions);
    return () => {
      window.removeEventListener("storage", syncPromotions);
      window.removeEventListener("lahuerta-promotions-updated", syncPromotions);
    };
  }, []);

  const setActiveBranch = useCallback((branch: BranchId) => {
    setCurrentBranch(branch);
    localStorage.setItem("lahuerta-branch", branch);
  }, []);

  const cart = useMemo(() => activeBranch ? carts[activeBranch] : [], [activeBranch, carts]);

  const addToCart = (product: Product) => {
    setCarts((current) => {
      const items = current[product.branchId].map(normalizeCartItem);
      const exists = items.some((item) => item.id === product.id);
      const basePrice = product.previousPrice !== undefined && product.previousPrice > product.price ? product.previousPrice : product.price;
      const updated = exists
        ? items.map((item) => item.id === product.id ? { ...item, quantity: item.quantity + 1, basePrice } : item)
        : [...items, { ...product, price: basePrice, previousPrice: undefined, basePrice, quantity: 1 }];
      return { ...current, [product.branchId]: repriceCarts({ ...current, [product.branchId]: updated }, promotions)[product.branchId] };
    });
  };

  const decreaseQuantity = (id: string, branch = activeBranch) => {
    if (!branch) return;
    setCarts((current) => {
      const remaining = current[branch].map((item) => item.id === id ? { ...item, quantity: item.quantity - 1 } : item).filter((item) => item.quantity > 0);
      return repriceCarts({ ...current, [branch]: remaining }, promotions);
    });
  };

  const removeFromCart = (id: string, branch = activeBranch) => {
    if (!branch) return;
    setCarts((current) => repriceCarts({ ...current, [branch]: current[branch].filter((item) => item.id !== id) }, promotions));
  };

  const clearCart = useCallback((branch: BranchId) => {
    setCarts((current) => ({ ...current, [branch]: [] }));
  }, []);

  return <CartContext.Provider value={{ cart, carts, activeBranch, hydrated, setActiveBranch, addToCart, removeFromCart, decreaseQuantity, clearCart }}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}
