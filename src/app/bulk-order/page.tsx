"use client";

import React, { useState } from "react";
import { useStore } from "@/components/StoreProvider";
import { formatINR, resolveUnitPrice } from "@/lib/pricing";
import { ShoppingCart, Plus, Trash2, CheckCircle2, AlertCircle } from "lucide-react";

interface RowInput {
  mpn: string;
  quantity: number;
}

interface MatchResult {
  requestedMpn: string;
  quantity: number;
  matched: boolean;
  product: {
    id: string;
    sku: string;
    mpn: string;
    slug: string;
    name: string;
    brandName: string;
    hsnCode: string;
    gstPercent: number;
    moq: number;
    availableStock: number;
    sellingPrice: number;
    dealerPrice: number;
    wholesalePrice: number;
    quantityPricing: string;
  } | null;
}

export default function BulkOrderPage() {
  const { user, addToCart, showToast } = useStore();
  const [rows, setRows] = useState<RowInput[]>([
    { mpn: "6ES7214-1AG40-0XB0", quantity: 5 },
    { mpn: "NDR-240-24", quantity: 10 },
    { mpn: "VFD015EL43A", quantity: 2 },
  ]);
  const [results, setResults] = useState<MatchResult[]>([]);
  const [loading, setLoading] = useState(false);

  const checkParts = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/bom/match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lines: rows.filter((r) => r.mpn.trim()) }),
      });
      const data = await res.json();
      setResults(data.results || []);
    } finally {
      setLoading(false);
    }
  };

  const addAllMatchedToCart = () => {
    let added = 0;
    for (const r of results) {
      if (r.matched && r.product && r.product.availableStock >= Math.max(r.product.moq, r.quantity)) {
        const p = r.product;
        addToCart(
          {
            productId: p.id,
            sku: p.sku,
            mpn: p.mpn,
            slug: p.slug,
            name: p.name,
            brandName: p.brandName,
            image: `/api/assets/product/${p.sku}`,
            hsnCode: p.hsnCode,
            gstPercent: p.gstPercent,
            moq: p.moq,
            availableStock: p.availableStock,
            sellingPrice: p.sellingPrice,
            dealerPrice: p.dealerPrice,
            wholesalePrice: p.wholesalePrice,
            quantityPricing: p.quantityPricing,
          },
          Math.max(p.moq, r.quantity)
        );
        added++;
      }
    }
    showToast(added ? `Added ${added} line items to cart` : "No in-stock matched parts to add");
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-slate-900">Quick Bulk Order Pad</h1>
        <p className="text-sm text-slate-600 mt-1">
          Enter VEYON SKUs or Manufacturer Part Numbers (MPNs) with quantities to verify live stock and volume pricing.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <div className="space-y-2">
          {rows.map((row, idx) => (
            <div key={idx} className="flex flex-wrap items-center gap-3">
              <span className="w-6 text-xs font-mono text-slate-400">{idx + 1}.</span>
              <input
                type="text"
                value={row.mpn}
                onChange={(e) => {
                  const next = [...rows];
                  next[idx].mpn = e.target.value;
                  setRows(next);
                }}
                placeholder="MPN or SKU (e.g. 6ES7214-1AG40-0XB0)"
                className="flex-1 min-w-[220px] rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs"
              />
              <input
                type="number"
                min={1}
                value={row.quantity}
                onChange={(e) => {
                  const next = [...rows];
                  next[idx].quantity = Math.max(1, Number(e.target.value) || 1);
                  setRows(next);
                }}
                className="w-28 rounded-lg border border-slate-300 px-3 py-2 text-xs font-bold tabular-nums"
              />
              <button
                type="button"
                onClick={() => setRows((prev) => prev.filter((_, i) => i !== idx))}
                className="rounded-lg border border-slate-200 p-2 text-slate-400 hover:text-rose-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => setRows((prev) => [...prev, { mpn: "", quantity: 1 }])}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50"
          >
            <Plus className="h-3.5 w-3.5" /> Add Line
          </button>
          <button
            type="button"
            onClick={checkParts}
            disabled={loading}
            className="rounded-lg bg-slate-900 px-5 py-2 text-xs font-bold text-white hover:bg-slate-800"
          >
            {loading ? "Checking Catalog..." : "Validate Stock & Tier Prices"}
          </button>
        </div>

        {results.length > 0 && (
          <div className="mt-6 border-t border-slate-200 pt-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-extrabold text-slate-900">Validation Results</h2>
              <button
                type="button"
                onClick={addAllMatchedToCart}
                className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2 text-xs font-extrabold text-slate-950 hover:bg-amber-400"
              >
                <ShoppingCart className="h-4 w-4" /> Add All Available to Cart
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                    <th className="p-2.5">Requested MPN/SKU</th>
                    <th className="p-2.5">Matched Product</th>
                    <th className="p-2.5">Qty</th>
                    <th className="p-2.5">Unit Price</th>
                    <th className="p-2.5">Stock</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {results.map((r, i) => {
                    const price = r.product
                      ? resolveUnitPrice({
                          sellingPrice: r.product.sellingPrice,
                          dealerPrice: r.product.dealerPrice,
                          wholesalePrice: r.product.wholesalePrice,
                          quantityPricingRaw: r.product.quantityPricing,
                          quantity: r.quantity,
                          userRole: user?.role,
                        })
                      : null;
                    return (
                      <tr key={i}>
                        <td className="p-2.5 font-mono font-bold">{r.requestedMpn}</td>
                        <td className="p-2.5">
                          {r.product ? (
                            <span className="text-slate-900 font-medium">{r.product.name}</span>
                          ) : (
                            <span className="text-rose-600 font-semibold">Not in catalog — use RFQ</span>
                          )}
                        </td>
                        <td className="p-2.5 font-bold tabular-nums">{r.quantity}</td>
                        <td className="p-2.5 font-bold tabular-nums">
                          {price ? `${formatINR(price.unitPrice)} (${price.appliedTier})` : "—"}
                        </td>
                        <td className="p-2.5">
                          {r.product ? (
                            r.product.availableStock >= r.quantity ? (
                              <span className="inline-flex items-center gap-1 text-emerald-700 font-bold">
                                <CheckCircle2 className="h-3.5 w-3.5" /> {r.product.availableStock} avail
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-amber-700 font-bold">
                                <AlertCircle className="h-3.5 w-3.5" /> {r.product.availableStock} avail
                              </span>
                            )
                          ) : (
                            "—"
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
