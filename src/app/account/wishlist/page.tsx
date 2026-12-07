"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ProductCard, ProductCardData } from "@/components/ProductCard";
import { useStore } from "@/components/StoreProvider";
import { CustomerAuthGuard } from "@/components/CustomerAuthGuard";

function WishlistInner() {
  const { user } = useStore();
  const [items, setItems] = useState<{ id: string; product: ProductCardData }[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    fetch("/api/wishlist")
      .then((r) => (r.ok ? r.json() : { items: [] }))
      .then((d) => {
        if (!cancelled) setItems(d.items || []);
      })
      .finally(() => {
        if (!cancelled) setLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, [user]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-slate-900">Saved Wishlist</h1>
        <Link href="/products" className="text-xs font-bold text-sky-700 hover:underline">
          Browse Catalog →
        </Link>
      </div>

      {!loaded ? (
        <div className="p-10 text-center text-sm text-slate-500">Loading wishlist...</div>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
          <p className="text-sm font-bold text-slate-800">No items saved in your wishlist</p>
          <p className="mt-1 text-xs text-slate-500">Sign in and click the heart icon on any product to save it here.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((w) => (
            <ProductCard key={w.id} product={w.product} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function WishlistPage() {
  return (
    <CustomerAuthGuard
      title="Sign In to View Your Wishlist"
      description="Access your saved industrial components and quick-add them to orders."
    >
      <WishlistInner />
    </CustomerAuthGuard>
  );
}
