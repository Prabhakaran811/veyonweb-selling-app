"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ShoppingCart, GitCompare, Heart, ClipboardList } from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { formatINR, resolveUnitPrice, QuantityTier } from "@/lib/pricing";

interface Props {
  product: {
    id: string;
    sku: string;
    mpn: string;
    slug: string;
    name: string;
    brandName: string;
    image: string;
    hsnCode: string;
    gstPercent: number;
    moq: number;
    availableStock: number;
    sellingPrice: number;
    mrp: number;
    dealerPrice: number;
    wholesalePrice: number;
    quantityPricing: string;
    parsedQuantityPricing: QuantityTier[];
  };
}

export function ProductDetailActions({ product }: Props) {
  const { user, addToCart, toggleCompare, compareSlugs, toggleWishlist, wishlistIds } = useStore();
  const [qty, setQty] = useState(Math.max(1, product.moq));

  const { unitPrice, appliedTier } = resolveUnitPrice({
    sellingPrice: product.sellingPrice,
    dealerPrice: product.dealerPrice,
    wholesalePrice: product.wholesalePrice,
    quantityPricingRaw: product.quantityPricing,
    quantity: qty,
    userRole: user?.role,
  });

  const isCompared = compareSlugs.includes(product.slug);
  const isSaved = wishlistIds.includes(product.id);

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <span className="text-3xl font-extrabold text-slate-900 tabular-nums">
              {formatINR(unitPrice)}
            </span>
            <span className="ml-2 text-xs font-medium text-slate-500">
              / unit (excl. {product.gstPercent}% GST)
            </span>
          </div>
          <span className="rounded bg-sky-100 px-2 py-0.5 text-xs font-bold text-sky-800">
            Active Tier: {appliedTier}
          </span>
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-slate-600">
          {product.mrp > unitPrice && (
            <span className="line-through">MRP: {formatINR(product.mrp)}</span>
          )}
          <span>Dealer: <strong className="text-slate-900 tabular-nums">{formatINR(product.dealerPrice)}</strong></span>
          <span>Wholesale: <strong className="text-slate-900 tabular-nums">{formatINR(product.wholesalePrice)}</strong></span>
        </div>

        {/* Tiered Quantity Pricing */}
        {product.parsedQuantityPricing.length > 0 && (
          <div className="mt-4">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Volume Quantity Break Pricing
            </div>
            <div className="grid grid-cols-3 gap-2">
              {product.parsedQuantityPricing.map((tier) => (
                <button
                  key={tier.minQty}
                  type="button"
                  onClick={() => setQty(Math.max(product.moq, tier.minQty))}
                  className={`rounded-lg border px-2.5 py-2 text-left text-xs transition ${
                    qty >= tier.minQty
                      ? "border-sky-600 bg-sky-50"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <div className="font-bold text-slate-900">{tier.minQty}+ pcs</div>
                  <div className="font-mono font-bold text-sky-700 tabular-nums">
                    {formatINR(tier.unitPrice)}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Quantity + Add to Cart */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center rounded-lg border border-slate-300 bg-white">
          <button
            type="button"
            onClick={() => setQty((q) => Math.max(product.moq, q - 1))}
            className="px-3 py-2 text-sm font-bold text-slate-700 hover:bg-slate-100"
          >
            -
          </button>
          <input
            type="number"
            min={product.moq}
            value={qty}
            onChange={(e) => setQty(Math.max(product.moq, Number(e.target.value) || product.moq))}
            className="w-16 border-x border-slate-200 py-2 text-center text-sm font-bold tabular-nums focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setQty((q) => q + 1)}
            className="px-3 py-2 text-sm font-bold text-slate-700 hover:bg-slate-100"
          >
            +
          </button>
        </div>

        <button
          type="button"
          disabled={product.availableStock < product.moq}
          onClick={() =>
            addToCart(
              {
                productId: product.id,
                sku: product.sku,
                mpn: product.mpn,
                slug: product.slug,
                name: product.name,
                brandName: product.brandName,
                image: product.image,
                hsnCode: product.hsnCode,
                gstPercent: product.gstPercent,
                moq: product.moq,
                availableStock: product.availableStock,
                sellingPrice: product.sellingPrice,
                dealerPrice: product.dealerPrice,
                wholesalePrice: product.wholesalePrice,
                quantityPricing: product.quantityPricing,
              },
              qty
            )
          }
          className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-extrabold text-slate-950 hover:bg-amber-400 disabled:bg-slate-300 disabled:text-slate-600"
        >
          <ShoppingCart className="h-4 w-4" />
          {product.availableStock >= product.moq
            ? `Add to Cart • ${formatINR(unitPrice * qty)}`
            : "Out of Stock — Request Quote"}
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => toggleCompare(product.slug)}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold ${
            isCompared
              ? "border-sky-600 bg-sky-50 text-sky-700"
              : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
          }`}
        >
          <GitCompare className="h-3.5 w-3.5" /> {isCompared ? "In Compare" : "Compare Specs"}
        </button>
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold ${
            isSaved
              ? "border-amber-500 bg-amber-50 text-amber-800"
              : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
          }`}
        >
          <Heart className="h-3.5 w-3.5" /> {isSaved ? "Wishlisted" : "Save to Wishlist"}
        </button>
        <Link
          href={`/rfq?mpn=${encodeURIComponent(product.mpn)}&qty=${qty}`}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <ClipboardList className="h-3.5 w-3.5" /> Request Project Quote
        </Link>
      </div>
    </div>
  );
}
