"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { getProduct, type BranchId, type Product } from "@/src/lib/products";

interface CartItem extends Product { quantity: number }
type BranchCarts = Record<BranchId, CartItem[]>;
interface CartContextType {
  cart: CartItem[];
  activeBranch: BranchId | null;
  setActiveBranch: (branch: BranchId) => void;
  addToCart: (product: Product) => void;
  removeFromCart: (id: string) => void;
  decreaseQuantity: (id: string) => void;
}

const emptyCarts: BranchCarts = { "sucursal-a": [], "sucursal-b": [] };
const CartContext = createContext<CartContextType | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [carts, setCarts] = useState<BranchCarts>(emptyCarts);
  const [activeBranch, setCurrentBranch] = useState<BranchId | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const storedCarts = localStorage.getItem("lahuerta-carts");
      const storedBranch = localStorage.getItem("lahuerta-branch");
      const path = window.location.pathname.split("/");
      const routeBranch = path[1] === "tienda" && (path[2] === "sucursal-a" || path[2] === "sucursal-b") ? path[2] : undefined;
      const routeProductBranch = path[1] === "product" ? getProduct(path[2])?.branchId : undefined;
      if (storedCarts) setCarts({ ...emptyCarts, ...JSON.parse(storedCarts) });
      const selectedBranch = routeBranch ?? routeProductBranch ?? storedBranch;
      if (selectedBranch === "sucursal-a" || selectedBranch === "sucursal-b") setCurrentBranch(selectedBranch);
    } catch {
      setCarts(emptyCarts);
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) localStorage.setItem("lahuerta-carts", JSON.stringify(carts));
  }, [carts, hydrated]);

  const setActiveBranch = useCallback((branch: BranchId) => {
    setCurrentBranch(branch);
    localStorage.setItem("lahuerta-branch", branch);
  }, []);

  const cart = useMemo(() => activeBranch ? carts[activeBranch] : [], [activeBranch, carts]);

  const addToCart = (product: Product) => {
    setCarts((current) => {
      const items = current[product.branchId];
      const exists = items.some((item) => item.id === product.id);
      const updated = exists
        ? items.map((item) => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item)
        : [...items, { ...product, quantity: 1 }];
      return { ...current, [product.branchId]: updated };
    });
  };

  const decreaseQuantity = (id: string) => {
    if (!activeBranch) return;
    setCarts((current) => ({
      ...current,
      [activeBranch]: current[activeBranch].map((item) => item.id === id ? { ...item, quantity: item.quantity - 1 } : item).filter((item) => item.quantity > 0),
    }));
  };

  const removeFromCart = (id: string) => {
    if (!activeBranch) return;
    setCarts((current) => ({ ...current, [activeBranch]: current[activeBranch].filter((item) => item.id !== id) }));
  };

  return <CartContext.Provider value={{ cart, activeBranch, setActiveBranch, addToCart, removeFromCart, decreaseQuantity }}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}


