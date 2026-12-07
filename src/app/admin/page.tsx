"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useStore } from "@/components/StoreProvider";
import { formatINR } from "@/lib/pricing";
import { AdminProductsTab } from "@/components/admin/AdminProductsTab";
import {
  AdminInventoryTab,
  AdminProcurementTab,
  AdminBrandsTab,
  AdminRfqsOrdersTab,
  AdminErpTab,
} from "@/components/admin/AdminOperationsTabs";
import { AdminCredentialsTab } from "@/components/admin/AdminCredentialsTab";
import { AdminLoginCard } from "@/components/admin/AdminLoginCard";
import { LayoutDashboard, Package, Warehouse, Truck, ShieldCheck, ClipboardList, Plug, KeyRound, LogOut } from "lucide-react";

type TabId = "overview" | "products" | "inventory" | "procurement" | "brands" | "orders" | "erp" | "credentials";

export default function AdminPortalPage() {
  const { user, authLoading, refreshUser, showToast } = useStore();
  const [tab, setTab] = useState<TabId>("overview");
  const [overview, setOverview] = useState<{
    kpis: {
      totalProducts: number;
      lowStockCount: number;
      totalOrders: number;
      totalRevenue: number;
      totalGstCollected: number;
      pendingRfqs: number;
      openPos: number;
    };
    lowStockProducts: { id: string; sku: string; name: string; availableStock: number }[];
  } | null>(null);
  const [brands, setBrands] = useState<{ id: string; name: string }[]>([]);
  const [categories, setCategories] = useState<{ id: string; name: string; specTemplate: string; parent?: { name: string } | null }[]>([]);

  const isAdmin = user && (user.role === "ADMIN" || user.role === "WAREHOUSE");

  useEffect(() => {
    if (!isAdmin) return;
    let cancelled = false;
    Promise.all([
      fetch("/api/admin/overview").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/admin/brands").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/admin/categories").then((r) => (r.ok ? r.json() : null)),
    ]).then(([ovData, brData, catData]) => {
      if (cancelled) return;
      if (ovData) setOverview(ovData);
      if (brData) setBrands(brData.brands || []);
      if (catData) setCategories(catData.categories || []);
    });
    return () => {
      cancelled = true;
    };
  }, [isAdmin]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    await refreshUser();
    showToast("Signed out of Admin Portal");
  };

  if (authLoading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-14 text-center text-sm text-slate-500">
        Verifying administrator session...
      </div>
    );
  }

  if (!isAdmin) {
    return <AdminLoginCard />;
  }

  const tabs: { id: TabId; label: string; icon: React.ReactNode }[] = [
    { id: "overview", label: "Overview", icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: "products", label: "Product Master", icon: <Package className="h-4 w-4" /> },
    { id: "inventory", label: "Warehouse & Stock", icon: <Warehouse className="h-4 w-4" /> },
    { id: "procurement", label: "Suppliers & POs", icon: <Truck className="h-4 w-4" /> },
    { id: "brands", label: "Brands & Auth", icon: <ShieldCheck className="h-4 w-4" /> },
    { id: "orders", label: "Orders, GST & RFQs", icon: <ClipboardList className="h-4 w-4" /> },
    { id: "erp", label: "ERP REST API", icon: <Plug className="h-4 w-4" /> },
    { id: "credentials", label: "Credentials & Users", icon: <KeyRound className="h-4 w-4" /> },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-sky-700">
            VEYON Enterprise Console • {user?.email} ({user?.role})
          </span>
          <h1 className="text-2xl font-extrabold text-slate-900">Admin, Inventory, Procurement &amp; ERP</h1>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/admin/credentials"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            <KeyRound className="h-3.5 w-3.5" /> Credential Page
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
          >
            <LogOut className="h-3.5 w-3.5" /> Sign Out
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition ${
              tab === t.id
                ? "bg-slate-900 text-amber-400"
                : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {tab === "overview" && overview && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="text-xs font-semibold text-slate-500">Total Billed Revenue</div>
              <div className="mt-1 text-2xl font-extrabold text-slate-900 tabular-nums">
                {formatINR(overview.kpis.totalRevenue)}
              </div>
              <div className="mt-1 text-[11px] text-emerald-700 font-semibold">
                GST Collected: {formatINR(overview.kpis.totalGstCollected)}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="text-xs font-semibold text-slate-500">Catalog SKUs</div>
              <div className="mt-1 text-2xl font-extrabold text-slate-900 tabular-nums">
                {overview.kpis.totalProducts}
              </div>
              <div className="mt-1 text-[11px] text-amber-700 font-semibold">
                {overview.kpis.lowStockCount} SKUs at/below reorder point
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="text-xs font-semibold text-slate-500">Pending RFQs / BOMs</div>
              <div className="mt-1 text-2xl font-extrabold text-slate-900 tabular-nums">
                {overview.kpis.pendingRfqs}
              </div>
              <div className="mt-1 text-[11px] text-slate-500">Awaiting B2B quote</div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="text-xs font-semibold text-slate-500">Open Purchase Orders</div>
              <div className="mt-1 text-2xl font-extrabold text-slate-900 tabular-nums">
                {overview.kpis.openPos}
              </div>
              <div className="mt-1 text-[11px] text-slate-500">Inbound supplier GRNs</div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-sm font-extrabold text-slate-900 mb-3">Low Stock &amp; Reorder Alerts</h2>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {overview.lowStockProducts.map((p) => (
                <div key={p.id} className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs">
                  <div className="font-mono font-bold text-slate-900">{p.sku}</div>
                  <div className="truncate text-slate-700">{p.name}</div>
                  <div className="mt-1 font-extrabold text-amber-800">{p.availableStock} pcs remaining</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === "products" && (
        <AdminProductsTab brands={brands} categories={categories} onToast={showToast} />
      )}
      {tab === "inventory" && <AdminInventoryTab onToast={showToast} />}
      {tab === "procurement" && <AdminProcurementTab onToast={showToast} />}
      {tab === "brands" && <AdminBrandsTab onToast={showToast} />}
      {tab === "orders" && <AdminRfqsOrdersTab onToast={showToast} />}
      {tab === "erp" && <AdminErpTab onToast={showToast} />}
      {tab === "credentials" && <AdminCredentialsTab onToast={showToast} />}
    </div>
  );
}
