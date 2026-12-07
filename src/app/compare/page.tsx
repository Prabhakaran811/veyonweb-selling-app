"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useStore } from "@/components/StoreProvider";
import { formatINR } from "@/lib/pricing";
import { Trash2, ShoppingCart } from "lucide-react";

interface CompareProduct {
  id: string;
  slug: string;
  sku: string;
  mpn: string;
  name: string;
  hsnCode: string;
  gstPercent: number;
  moq: number;
  sellingPrice: number;
  dealerPrice: number;
  wholesalePrice: number;
  quantityPricing: string;
  availableStock: number;
  leadTimeDays: number;
  warrantyPeriod: string;
  countryOfOrigin: string;
  dimensions: string;
  weightKg: number;
  brand: { name: string };
  category: { name: string };
  parsedSpecs: Record<string, string>;
}

export default function ComparePage() {
  const { compareSlugs, toggleCompare, addToCart } = useStore();
  const [fetched, setFetched] = useState<{ key: string; items: CompareProduct[] }>({
    key: "",
    items: [],
  });

  const slugsKey = compareSlugs.join(",");
  const loading = compareSlugs.length > 0 && fetched.key !== slugsKey;
  const products =
    compareSlugs.length === 0
      ? []
      : fetched.items.filter((p) => compareSlugs.includes(p.slug));

  useEffect(() => {
    if (compareSlugs.length === 0) return;
    let cancelled = false;
    Promise.all(
      compareSlugs.map((slug) =>
        fetch(`/api/products/${encodeURIComponent(slug)}`)
          .then((r) => (r.ok ? r.json() : null))
          .then((d) => d?.product || null)
          .catch(() => null)
      )
    ).then((list) => {
      if (!cancelled) {
        setFetched({ key: slugsKey, items: list.filter(Boolean) });
      }
    });
    return () => {
      cancelled = true;
    };
  }, [compareSlugs, slugsKey]);

  const allSpecKeys = Array.from(
    new Set(products.flatMap((p) => Object.keys(p.parsedSpecs || {})))
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Technical Product Comparison</h1>
          <p className="text-xs text-slate-500 mt-1">
            Compare up to 4 industrial products side-by-side across electrical, mechanical, and commercial parameters.
          </p>
        </div>
        <Link href="/products" className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-800">
          + Add Products
        </Link>
      </div>

      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          Loading specifications...
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
          <h2 className="text-base font-bold text-slate-900">No products selected for comparison</h2>
          <p className="mt-1 text-xs text-slate-500">
            Click the Compare icon on any product card in the catalog to inspect side-by-side specs.
          </p>
          <Link href="/products" className="mt-4 inline-block rounded-lg bg-slate-900 px-5 py-2 text-xs font-bold text-white">
            Browse Catalog
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full min-w-[700px] border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th className="w-48 p-4 text-left font-bold text-slate-700">Attribute</th>
                {products.map((p) => (
                  <th key={p.id} className="p-4 text-left align-top">
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-mono text-[11px] font-bold text-sky-700">{p.mpn}</span>
                      <button
                        type="button"
                        onClick={() => toggleCompare(p.slug)}
                        className="text-slate-400 hover:text-rose-600"
                        title="Remove"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <Link href={`/products/${p.slug}`} className="mt-1 block text-sm font-extrabold text-slate-900 hover:text-sky-700">
                      {p.name}
                    </Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              <tr>
                <td className="bg-slate-50 p-3 font-bold text-slate-700">Brand / SKU</td>
                {products.map((p) => (
                  <td key={p.id} className="p-3 font-medium">
                    {p.brand.name} • <span className="font-mono text-slate-500">{p.sku}</span>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="bg-slate-50 p-3 font-bold text-slate-700">Price (Excl. GST)</td>
                {products.map((p) => (
                  <td key={p.id} className="p-3 text-sm font-extrabold text-slate-900 tabular-nums">
                    {formatINR(p.sellingPrice)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="bg-slate-50 p-3 font-bold text-slate-700">Stock &amp; Lead Time</td>
                {products.map((p) => (
                  <td key={p.id} className="p-3">
                    {p.availableStock > 0 ? (
                      <span className="font-bold text-emerald-700">{p.availableStock} in stock ({p.leadTimeDays}d)</span>
                    ) : (
                      <span className="font-bold text-amber-700">Lead {p.leadTimeDays} days</span>
                    )}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="bg-slate-50 p-3 font-bold text-slate-700">HSN / Warranty / Origin</td>
                {products.map((p) => (
                  <td key={p.id} className="p-3">
                    {p.hsnCode} • {p.warrantyPeriod} • {p.countryOfOrigin}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="bg-slate-50 p-3 font-bold text-slate-700">Dimensions &amp; Weight</td>
                {products.map((p) => (
                  <td key={p.id} className="p-3">
                    {p.dimensions} ({p.weightKg} kg)
                  </td>
                ))}
              </tr>
              {allSpecKeys.map((key) => (
                <tr key={key}>
                  <td className="bg-slate-50 p-3 font-bold text-slate-700">{key}</td>
                  {products.map((p) => (
                    <td key={p.id} className="p-3 text-slate-800">
                      {p.parsedSpecs?.[key] || "—"}
                    </td>
                  ))}
                </tr>
              ))}
              <tr>
                <td className="bg-slate-50 p-3 font-bold text-slate-700">Action</td>
                {products.map((p) => (
                  <td key={p.id} className="p-3">
                    <button
                      type="button"
                      disabled={p.availableStock < p.moq}
                      onClick={() =>
                        addToCart({
                          productId: p.id,
                          sku: p.sku,
                          mpn: p.mpn,
                          slug: p.slug,
                          name: p.name,
                          brandName: p.brand.name,
                          image: `/api/assets/product/${p.sku}`,
                          hsnCode: p.hsnCode,
                          gstPercent: p.gstPercent,
                          moq: p.moq,
                          availableStock: p.availableStock,
                          sellingPrice: p.sellingPrice,
                          dealerPrice: p.dealerPrice,
                          wholesalePrice: p.wholesalePrice,
                          quantityPricing: p.quantityPricing,
                        })
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-xs font-bold text-white hover:bg-slate-800 disabled:bg-slate-300"
                    >
                      <ShoppingCart className="h-3.5 w-3.5 text-amber-400" /> Add to Cart
                    </button>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
