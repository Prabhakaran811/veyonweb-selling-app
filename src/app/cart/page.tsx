"use client";

import React from "react";
import Link from "next/link";
import { useStore } from "@/components/StoreProvider";
import { formatINR, resolveUnitPrice } from "@/lib/pricing";
import { Trash2, ArrowRight, ShoppingCart } from "lucide-react";

export default function CartPage() {
  const { user, cart, updateCartQty, removeFromCart } = useStore();

  const enriched = cart.map((item) => {
    const { unitPrice, appliedTier } = resolveUnitPrice({
      sellingPrice: item.sellingPrice,
      dealerPrice: item.dealerPrice,
      wholesalePrice: item.wholesalePrice,
      quantityPricingRaw: item.quantityPricing,
      quantity: item.quantity,
      userRole: user?.role,
    });
    const lineSub = unitPrice * item.quantity;
    const lineGst = (lineSub * item.gstPercent) / 100;
    return { ...item, unitPrice, appliedTier, lineSub, lineGst };
  });

  const subtotal = enriched.reduce((sum, item) => sum + item.lineSub, 0);
  const estGst = enriched.reduce((sum, item) => sum + item.lineGst, 0);

  const shipping = subtotal === 0 || subtotal >= 15000 ? 0 : 350;
  const grandTotal = subtotal + estGst + shipping;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-extrabold text-slate-900 mb-6">Shopping Cart</h1>

      {cart.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
          <ShoppingCart className="mx-auto h-10 w-10 text-slate-300" />
          <h2 className="mt-3 text-base font-bold text-slate-900">Your material cart is empty</h2>
          <p className="mt-1 text-xs text-slate-500">
            Browse PLCs, VFDs, Switchgear, Sensors, or paste a BOM in Bulk Order.
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <Link href="/products" className="rounded-lg bg-slate-900 px-5 py-2.5 text-xs font-bold text-white">
              Browse Catalog
            </Link>
            <Link href="/bom-upload" className="rounded-lg border border-slate-300 px-5 py-2.5 text-xs font-bold text-slate-800">
              Upload BOM
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8 space-y-3">
            {enriched.map((item) => (
              <div
                key={item.productId}
                className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div className="flex items-center gap-4 min-w-0 flex-1">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-16 w-20 rounded-lg border border-slate-100 bg-slate-50 object-contain shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-mono font-bold text-sky-700">{item.mpn}</span>
                      <span className="text-slate-400">•</span>
                      <span className="font-mono text-slate-500">{item.sku}</span>
                    </div>
                    <Link href={`/products/${item.slug}`} className="block truncate text-sm font-bold text-slate-900 hover:text-sky-700">
                      {item.name}
                    </Link>
                    <div className="mt-1 text-xs text-slate-500">
                      HSN: {item.hsnCode} • GST {item.gstPercent}% • Tier:{" "}
                      <span className="font-semibold text-sky-700">{item.appliedTier}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex items-center rounded-lg border border-slate-300">
                    <button
                      type="button"
                      onClick={() => updateCartQty(item.productId, item.quantity - 1)}
                      className="px-2.5 py-1 text-sm font-bold"
                    >
                      -
                    </button>
                    <input
                      type="number"
                      min={item.moq}
                      value={item.quantity}
                      onChange={(e) => updateCartQty(item.productId, Number(e.target.value) || item.moq)}
                      className="w-12 border-x border-slate-200 py-1 text-center text-xs font-bold tabular-nums"
                    />
                    <button
                      type="button"
                      onClick={() => updateCartQty(item.productId, item.quantity + 1)}
                      className="px-2.5 py-1 text-sm font-bold"
                    >
                      +
                    </button>
                  </div>

                  <div className="w-28 text-right">
                    <div className="text-sm font-extrabold text-slate-900 tabular-nums">
                      {formatINR(item.lineSub)}
                    </div>
                    <div className="text-[11px] text-slate-500 tabular-nums">
                      {formatINR(item.unitPrice)} / ea
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeFromCart(item.productId)}
                    className="text-slate-400 hover:text-rose-600"
                    title="Remove item"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm h-fit space-y-4">
            <h2 className="text-base font-extrabold text-slate-900">Order &amp; GST Summary</h2>
            <div className="space-y-2 text-xs border-b border-slate-200 pb-4">
              <div className="flex justify-between">
                <span className="text-slate-600">Taxable Subtotal</span>
                <span className="font-bold tabular-nums">{formatINR(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Estimated GST (CGST+SGST / IGST)</span>
                <span className="font-bold tabular-nums">{formatINR(estGst)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Freight (Free ≥ ₹15,000)</span>
                <span className="font-bold tabular-nums">
                  {shipping === 0 ? "FREE" : formatINR(shipping)}
                </span>
              </div>
            </div>
            <div className="flex justify-between text-base font-extrabold text-slate-900">
              <span>Grand Total</span>
              <span className="tabular-nums">{formatINR(grandTotal)}</span>
            </div>
            <Link
              href="/checkout"
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-amber-500 px-5 py-3 text-sm font-extrabold text-slate-950 hover:bg-amber-400"
            >
              Proceed to Checkout <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
