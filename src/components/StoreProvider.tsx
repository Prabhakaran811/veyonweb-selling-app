"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import type { CartItem } from "@/lib/types";

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  phone?: string | null;
  role: string;
  companyName?: string | null;
  gstin?: string | null;
  billingAddress?: string | null;
  shippingAddress?: string | null;
  stateCode: string;
}

interface StoreContextValue {
  user: AuthUser | null;
  authLoading: boolean;
  refreshUser: () => Promise<void>;
  cart: CartItem[];
  addToCart: (item: Omit<CartItem, "quantity">, qty?: number) => void;
  updateCartQty: (productId: string, qty: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  compareSlugs: string[];
  toggleCompare: (slug: string) => void;
  wishlistIds: string[];
  toggleWishlist: (productId: string) => Promise<void>;
  toast: string | null;
  showToast: (msg: string) => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

const CART_KEY = "veyon_cart_v1";
const COMPARE_KEY = "veyon_compare_v1";

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [compareSlugs, setCompareSlugs] = useState<string[]>([]);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((prev) => (prev === msg ? null : prev)), 3200);
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me");
      if (res.ok) {
        const data = await res.json();
        setUser(data.user || null);
        if (data.user) {
          const wRes = await fetch("/api/wishlist");
          if (wRes.ok) {
            const wData = await wRes.json();
            setWishlistIds((wData.items || []).map((i: { productId: string }) => i.productId));
          }
        } else {
          setWishlistIds([]);
        }
      }
    } catch {
      // ignore network error on boot
    }
  }, []);

  useEffect(() => {
    let active = true;
    const init = async () => {
      await Promise.resolve();
      if (!active) return;
      try {
        const savedCart = localStorage.getItem(CART_KEY);
        if (savedCart) setCart(JSON.parse(savedCart));
        const savedCompare = localStorage.getItem(COMPARE_KEY);
        if (savedCompare) setCompareSlugs(JSON.parse(savedCompare));
      } catch {
        // ignore invalid storage
      }
      setHydrated(true);
      try {
        await refreshUser();
      } finally {
        if (active) setAuthLoading(false);
      }
    };
    void init();
    return () => {
      active = false;
    };
  }, [refreshUser]);

  useEffect(() => {
    if (hydrated) {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    }
  }, [cart, hydrated]);

  useEffect(() => {
    if (hydrated) {
      localStorage.setItem(COMPARE_KEY, JSON.stringify(compareSlugs));
    }
  }, [compareSlugs, hydrated]);

  const addToCart = useCallback(
    (item: Omit<CartItem, "quantity">, qty?: number) => {
      const addQty = Math.max(item.moq || 1, qty || item.moq || 1);
      setCart((prev) => {
        const idx = prev.findIndex((p) => p.productId === item.productId);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = { ...next[idx], quantity: next[idx].quantity + (qty || 1) };
          return next;
        }
        return [...prev, { ...item, quantity: addQty }];
      });
      showToast(`Added ${item.sku} (${addQty}x) to cart`);
    },
    [showToast]
  );

  const updateCartQty = useCallback((productId: string, qty: number) => {
    setCart((prev) =>
      prev.map((item) =>
        item.productId === productId
          ? { ...item, quantity: Math.max(item.moq || 1, qty) }
          : item
      )
    );
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const toggleCompare = useCallback(
    (slug: string) => {
      setCompareSlugs((prev) => {
        if (prev.includes(slug)) {
          showToast("Removed from comparison");
          return prev.filter((s) => s !== slug);
        }
        if (prev.length >= 4) {
          showToast("Maximum 4 products can be compared side-by-side");
          return prev;
        }
        showToast("Added to product comparison");
        return [...prev, slug];
      });
    },
    [showToast]
  );

  const toggleWishlist = useCallback(
    async (productId: string) => {
      const res = await fetch("/api/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId }),
      });
      if (res.status === 401) {
        showToast("Sign in to save items to your wishlist");
        return;
      }
      if (res.ok) {
        const data = await res.json();
        setWishlistIds((prev) =>
          data.saved ? [...new Set([...prev, productId])] : prev.filter((id) => id !== productId)
        );
        showToast(data.saved ? "Saved to wishlist" : "Removed from wishlist");
      }
    },
    [showToast]
  );

  return (
    <StoreContext.Provider
      value={{
        user,
        authLoading,
        refreshUser,
        cart,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        compareSlugs,
        toggleCompare,
        wishlistIds,
        toggleWishlist,
        toast,
        showToast,
      }}
    >
      {children}
      {toast && (
        <div className="no-print fixed bottom-5 right-5 z-50 rounded-lg bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-xl border border-amber-500/40">
          {toast}
        </div>
      )}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
