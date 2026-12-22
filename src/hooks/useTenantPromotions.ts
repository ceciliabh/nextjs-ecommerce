"use client";

import { useEffect, useState } from "react";
import type { TenantId } from "@/src/lib/products";
import { createMockPromotions, loadPromotions, type Promotion } from "@/src/lib/promotions";

export function useTenantPromotions(tenantId: TenantId) {
  const [promotions, setPromotions] = useState<Promotion[]>(createMockPromotions);
  useEffect(() => {
    // Load persisted client-side demo data after hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPromotions(loadPromotions());
    const syncPromotions = () => setPromotions(loadPromotions());
    window.addEventListener("storage", syncPromotions);
    window.addEventListener("lahuerta-promotions-updated", syncPromotions);
    return () => {
      window.removeEventListener("storage", syncPromotions);
      window.removeEventListener("lahuerta-promotions-updated", syncPromotions);
    };
  }, []);
  return promotions.filter((promotion) => promotion.tenantId === tenantId);
}
