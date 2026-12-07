"use client";

import React from "react";
import Link from "next/link";
import { ShoppingCart, GitCompare, Heart, CheckCircle2, Clock } from "lucide-react";
import { useStore } from "./StoreProvider";
import { formatINR, resolveUnitPrice } from "@/lib/pricing";

export interface ProductCardData {
  id: string;
  name: string;
  slug: string;
  sku: string;
  mpn: string;
  sellingPrice: number;
  mrp: number;
  dealerPrice: number;
  wholesalePrice: number;
  quantityPricing: string;
  hsnCode: string;
  gstPercent: number;
  moq: number;
  availableStock: number;
  leadTimeDays: number;
  offerBadge?: string | null;
  lifecycleStatus: string;
  brand: { name: string; slug: string };
  category: { name: string; slug: string };
  parsedImages?: string[];
}

export function ProductCard({ product }: { product: ProductCardData }) {
  const { user, addToCart, toggleCompare, compareSlugs, toggleWishlist, wishlistIds } = useStore();
  const isCompared = compareSlugs.includes(product.slug);
  const isSaved = wishlistIds.includes(product.id);

  const { unitPrice, appliedTier } = resolveUnitPrice({
    sellingPrice: product.sellingPrice,
    dealerPrice: product.dealerPrice,
    wholesalePrice: product.wholesalePrice,
    quantityPricingRaw: product.quantityPricing,
    quantity: product.moq || 1,
    userRole: user?.role,
  });

  const imgSrc = product.parsedImages?.[0] || `/api/assets/product/${product.sku}`;

  return (
    <div className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-sky-400 hover:shadow-md">
      <div>
        <div className="flex items-start justify-between gap-2 mb-2">
          <span className="inline-flex items-center rounded bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700">
            {product.brand.name}
          </span>
          {product.offerBadge ? (
            <span className="rounded bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800">
              {product.offerBadge}
            </span>
          ) : (
            <span className="font-mono text-[11px] text-slate-400">{product.sku}</span>
          )}
        </div>

        <Link href={`/products/${product.slug}`} className="block overflow-hidden rounded-lg border border-slate-100 bg-slate-50 mb-3">
          <img
            src={imgSrc}
            alt={product.name}
            className="h-44 w-full object-contain transition duration-300 group-hover:scale-[1.02]"
          />
        </Link>

        <div className="font-mono text-xs font-bold text-sky-700">MPN: {product.mpn}</div>
        <Link
          href={`/products/${product.slug}`}
          className="mt-1 line-clamp-2 text-sm font-bold text-slate-900 hover:text-sky-700 min-h-[2.5rem]"
        >
          {product.name}
        </Link>
        <div className="mt-1 text-xs text-slate-500 truncate">{product.category.name}</div>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-100">
        <div className="flex items-baseline justify-between gap-2">
          <div>
            <span className="text-lg font-extrabold text-slate-900 tabular-nums">
              {formatINR(unitPrice)}
            </span>
            <span className="ml-1 text-[11px] text-slate-500">+ {product.gstPercent}% GST</span>
          </div>
          {appliedTier !== "Standard" && (
            <span className="rounded bg-sky-100 px-1.5 py-0.5 text-[10px] font-bold text-sky-800">
              {appliedTier}
            </span>
          )}
        </div>
        {product.mrp > unitPrice && (
          <div className="text-[11px] text-slate-400 line-through tabular-nums">
            MRP {formatINR(product.mrp)}
          </div>
        )}

        <div className="mt-2 flex items-center justify-between text-xs">
          {product.availableStock > 0 ? (
            <span className="flex items-center gap-1 font-semibold text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" /> {product.availableStock} Ready Stock
            </span>
          ) : (
            <span className="flex items-center gap-1 font-semibold text-amber-700">
              <Clock className="h-3.5 w-3.5" /> Lead: {product.leadTimeDays}d
            </span>
          )}
          <span className="text-slate-500">MOQ: {product.moq}</span>
        </div>

        <div className="mt-3 flex items-center gap-2">
          <button
            type="button"
            disabled={product.availableStock < product.moq}
            onClick={() =>
              addToCart({
                productId: product.id,
                sku: product.sku,
                mpn: product.mpn,
                slug: product.slug,
                name: product.name,
                brandName: product.brand.name,
                image: imgSrc,
                hsnCode: product.hsnCode,
                gstPercent: product.gstPercent,
                moq: product.moq,
                availableStock: product.availableStock,
                sellingPrice: product.sellingPrice,
                dealerPrice: product.dealerPrice,
                wholesalePrice: product.wholesalePrice,
                quantityPricing: product.quantityPricing,
              })
            }
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-xs font-bold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            <ShoppingCart className="h-3.5 w-3.5 text-amber-400" />
            {product.availableStock >= product.moq ? "Add to Cart" : "Quote Only"}
          </button>

          <button
            type="button"
            onClick={() => toggleCompare(product.slug)}
            title="Compare specs"
            className={`rounded-lg border p-2 transition ${
              isCompared
                ? "border-sky-600 bg-sky-50 text-sky-700"
                : "border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}
          >
            <GitCompare className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => toggleWishlist(product.id)}
            title="Save to wishlist"
            className={`rounded-lg border p-2 transition ${
              isSaved
                ? "border-amber-500 bg-amber-50 text-amber-600"
                : "border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}
          >
            <Heart className={`h-4 w-4 ${isSaved ? "fill-amber-500" : ""}`} />
          </button>
        </div>
      </div>
    </div>
  );
}
