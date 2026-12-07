"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  ShoppingCart,
  GitCompare,
  Heart,
  User,
  FileSpreadsheet,
  ClipboardList,
  Truck,
  ShieldCheck,
  Package,
  Menu,
  X,
  Headphones,
} from "lucide-react";
import { useStore } from "./StoreProvider";
import { formatINR, SELLER_GSTIN } from "@/lib/pricing";

interface QuickResult {
  id: string;
  slug: string;
  sku: string;
  mpn: string;
  name: string;
  sellingPrice: number;
  availableStock: number;
  brand: { name: string };
}

export function SiteHeader() {
  const router = useRouter();
  const { user, cart, compareSlugs, wishlistIds } = useStore();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<QuickResult[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      return;
    }
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/products?q=${encodeURIComponent(trimmed)}&limit=6`);
        if (res.ok && !cancelled) {
          const data = await res.json();
          setResults(data.items || []);
          setShowDropdown(true);
        }
      } catch {
        // ignore
      }
    }, 180);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query]);

  const visibleResults = query.trim().length < 2 ? [] : results;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setShowDropdown(false);
    router.push(query.trim() ? `/products?q=${encodeURIComponent(query.trim())}` : "/products");
  };

  return (
    <header className="no-print sticky top-0 z-40 border-b border-slate-200 bg-white shadow-sm">
      {/* Top B2B Utility Bar */}
      <div className="bg-slate-950 text-slate-300 text-xs">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-1.5">
          <div className="flex items-center gap-4">
            <span className="font-semibold text-amber-400">VEYON AUTOMATION</span>
            <span className="hidden sm:inline text-slate-400">GSTIN: {SELLER_GSTIN}</span>
            <span className="hidden md:inline text-emerald-400">● Ready-Stock Same-Day Dispatch</span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/bulk-order" className="hover:text-amber-400 flex items-center gap-1">
              <Package className="h-3.5 w-3.5" /> Bulk Order
            </Link>
            <Link href="/bom-upload" className="hover:text-amber-400 flex items-center gap-1">
              <FileSpreadsheet className="h-3.5 w-3.5" /> BOM Upload
            </Link>
            <Link href="/rfq" className="hover:text-amber-400 flex items-center gap-1">
              <ClipboardList className="h-3.5 w-3.5" /> Request Quote
            </Link>
            <Link href="/track-order" className="hover:text-amber-400 flex items-center gap-1">
              <Truck className="h-3.5 w-3.5" /> Track Order
            </Link>
            <Link href="/support" className="hover:text-amber-400 flex items-center gap-1">
              <Headphones className="h-3.5 w-3.5" /> Support
            </Link>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <img
            src="/veyon-logo.png"
            alt="VEYON Automation"
            className="h-9 sm:h-10 w-auto object-contain"
          />
        </Link>

        {/* High-Performance Industrial Search Bar */}
        <div ref={searchRef} className="relative flex-1 max-w-2xl hidden md:block">
          <form onSubmit={handleSearch} className="flex">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => visibleResults.length > 0 && setShowDropdown(true)}
              placeholder="Search exact or partial MPN (e.g. 6ES7214, VFD015EL43A), VEYON SKU, brand, or specs..."
              className="w-full rounded-l-lg border border-slate-300 bg-slate-50 px-4 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              className="flex items-center gap-1.5 rounded-r-lg bg-slate-900 px-5 py-2 text-sm font-semibold text-white hover:bg-slate-800 transition"
            >
              <Search className="h-4 w-4 text-amber-400" />
              Search
            </button>
          </form>

          {showDropdown && visibleResults.length > 0 && (
            <div className="absolute left-0 right-0 top-full mt-1 rounded-lg border border-slate-200 bg-white shadow-xl z-50 overflow-hidden">
              <div className="bg-slate-50 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                Instant MPN / SKU Matches
              </div>
              {visibleResults.map((item) => (
                <Link
                  key={item.id}
                  href={`/products/${item.slug}`}
                  onClick={() => setShowDropdown(false)}
                  className="flex items-center justify-between px-3 py-2.5 hover:bg-sky-50 border-b border-slate-100 last:border-0"
                >
                  <div className="min-w-0 pr-3">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-sky-700 bg-sky-50 px-1.5 py-0.5 rounded">
                        {item.mpn}
                      </span>
                      <span className="font-mono text-xs text-slate-500">{item.sku}</span>
                      <span className="text-xs font-semibold text-slate-700">{item.brand.name}</span>
                    </div>
                    <div className="truncate text-sm font-medium text-slate-900 mt-0.5">{item.name}</div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-sm font-bold text-slate-900 tabular-nums">
                      {formatINR(item.sellingPrice)}
                    </div>
                    <div
                      className={`text-[11px] font-medium ${
                        item.availableStock > 0 ? "text-emerald-700" : "text-amber-700"
                      }`}
                    >
                      {item.availableStock > 0 ? `${item.availableStock} in stock` : "Lead time"}
                    </div>
                  </div>
                </Link>
              ))}
              <button
                type="button"
                onClick={() => {
                  setShowDropdown(false);
                  router.push(`/products?q=${encodeURIComponent(query)}`);
                }}
                className="w-full bg-slate-900 px-3 py-2 text-center text-xs font-semibold text-amber-400 hover:bg-slate-800"
              >
                View all search results for &ldquo;{query}&rdquo; →
              </button>
            </div>
          )}
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/compare"
            className="relative flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            title="Compare Products"
          >
            <GitCompare className="h-4 w-4 text-slate-600" />
            <span className="hidden lg:inline">Compare</span>
            {compareSlugs.length > 0 && (
              <span className="rounded-full bg-sky-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                {compareSlugs.length}
              </span>
            )}
          </Link>

          <Link
            href="/account/wishlist"
            className="relative flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            title="Wishlist"
          >
            <Heart className="h-4 w-4 text-slate-600" />
            {wishlistIds.length > 0 && (
              <span className="rounded-full bg-amber-500 px-1.5 py-0.5 text-[10px] font-bold text-slate-950">
                {wishlistIds.length}
              </span>
            )}
          </Link>

          <Link
            href="/cart"
            className="relative flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 transition"
          >
            <ShoppingCart className="h-4 w-4" />
            <span>Cart</span>
            <span className="rounded-full bg-slate-900 px-1.5 py-0.5 text-[10px] font-bold text-white tabular-nums">
              {cartCount}
            </span>
          </Link>

          <Link
            href="/account"
            className="hidden sm:flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100"
          >
            <User className="h-4 w-4 text-sky-700" />
            <span className="max-w-[130px] truncate">{user ? user.name : "Sign In / Register"}</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenu((v) => !v)}
            className="md:hidden rounded-lg border border-slate-200 p-2 text-slate-700"
            aria-label="Toggle menu"
          >
            {mobileMenu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Category Navigation Strip */}
      <nav className="border-t border-slate-200 bg-slate-50 hidden md:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2 text-xs font-semibold text-slate-700">
          <div className="flex items-center gap-5 overflow-x-auto">
            <Link href="/products" className="text-slate-950 hover:text-sky-700 whitespace-nowrap">
              All Products
            </Link>
            <Link href="/categories" className="hover:text-sky-700 whitespace-nowrap">
              Categories
            </Link>
            <Link href="/brands" className="hover:text-sky-700 whitespace-nowrap">
              Shop by Brand
            </Link>
            <Link href="/categories/industrial-automation" className="hover:text-sky-700 whitespace-nowrap">
              PLCs, HMIs & VFDs
            </Link>
            <Link href="/categories/electrical-panel-components" className="hover:text-sky-700 whitespace-nowrap">
              Panel Switchgear & SMPS
            </Link>
            <Link href="/categories/industrial-sensors-instrumentation" className="hover:text-sky-700 whitespace-nowrap">
              Sensors & Instrumentation
            </Link>
            <Link href="/categories/industrial-communication-iiot" className="hover:text-sky-700 whitespace-nowrap">
              IIoT & Gateways
            </Link>
            <Link href="/categories/electrical-wiring-accessories" className="hover:text-sky-700 whitespace-nowrap">
              Cables & Wiring
            </Link>
          </div>
          <Link href="/support" className="flex items-center gap-1 text-sky-700 hover:underline shrink-0">
            <ShieldCheck className="h-3.5 w-3.5" /> Engineering Support
          </Link>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {mobileMenu && (
        <div className="border-t border-slate-200 bg-white p-4 md:hidden space-y-3">
          <form onSubmit={handleSearch} className="flex">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search MPN, SKU, or brand..."
              className="w-full rounded-l-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <button type="submit" className="rounded-r-lg bg-slate-900 px-4 text-sm font-semibold text-white">
              Go
            </button>
          </form>
          <div className="grid grid-cols-2 gap-2 text-sm font-medium">
            <Link href="/products" onClick={() => setMobileMenu(false)} className="rounded bg-slate-50 p-2">All Products</Link>
            <Link href="/categories" onClick={() => setMobileMenu(false)} className="rounded bg-slate-50 p-2">Categories</Link>
            <Link href="/brands" onClick={() => setMobileMenu(false)} className="rounded bg-slate-50 p-2">Brands</Link>
            <Link href="/rfq" onClick={() => setMobileMenu(false)} className="rounded bg-slate-50 p-2">Request Quote</Link>
            <Link href="/bom-upload" onClick={() => setMobileMenu(false)} className="rounded bg-slate-50 p-2">BOM Upload</Link>
            <Link href="/bulk-order" onClick={() => setMobileMenu(false)} className="rounded bg-slate-50 p-2">Bulk Order</Link>
            <Link href="/account" onClick={() => setMobileMenu(false)} className="rounded bg-slate-50 p-2">Account</Link>
            <Link href="/track-order" onClick={() => setMobileMenu(false)} className="rounded bg-slate-50 p-2">Track Order</Link>
          </div>
        </div>
      )}
    </header>
  );
}
