"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { formatINR } from "@/lib/pricing";
import { Truck, Search, CheckCircle2 } from "lucide-react";

interface TrackOrderData {
  orderNumber: string;
  status: string;
  carrier: string | null;
  trackingNumber: string | null;
  totalAmount: number;
  shippingAddress: string;
  shipmentEvents: {
    id: string;
    status: string;
    location: string;
    description: string;
    timestamp: string;
  }[];
  items: { id: string; sku: string; mpn: string; name: string; quantity: number }[];
}

function TrackOrderInner() {
  const sp = useSearchParams();
  const initialQuery = sp.get("orderNumber") || "";
  const [query, setQuery] = useState(initialQuery);
  const [order, setOrder] = useState<TrackOrderData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const lookup = async (ordNo: string) => {
    if (!ordNo.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/orders/track?orderNumber=${encodeURIComponent(ordNo.trim())}`);
      const data = await res.json();
      if (!res.ok) {
        setOrder(null);
        setError(data.error || "Order not found");
      } else {
        setOrder(data.order);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    if (!initialQuery.trim()) return;
    fetch(`/api/orders/track?orderNumber=${encodeURIComponent(initialQuery.trim())}`)
      .then(async (res) => {
        const data = await res.json();
        if (cancelled) return;
        if (!res.ok) {
          setOrder(null);
          setError(data.error || "Order not found");
        } else {
          setOrder(data.order);
          setError(null);
        }
      })
      .catch(() => {
        if (!cancelled) setError("Unable to track order");
      });
    return () => {
      cancelled = true;
    };
  }, [initialQuery]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
          <Truck className="h-6 w-6 text-sky-700" /> Order &amp; Shipment Tracking
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Enter your VEYON Order Number or courier AWB tracking ID to view live dispatch updates.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          lookup(query);
        }}
        className="flex gap-2"
      >
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Order Number or AWB..."
          className="flex-1 rounded-lg border border-slate-300 bg-white px-4 py-2.5 font-mono text-sm"
        />
        <button type="submit" className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-bold text-white">
          <Search className="h-4 w-4 text-amber-400" /> {loading ? "Checking..." : "Track"}
        </button>
      </form>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          {error}
        </div>
      )}

      {order && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <div className="font-mono text-lg font-extrabold text-slate-900">{order.orderNumber}</div>
              <div className="text-xs text-slate-500">
                Carrier: {order.carrier || "VEYON Logistics"} • AWB:{" "}
                <span className="font-mono font-semibold">{order.trackingNumber}</span>
              </div>
            </div>
            <div className="text-right">
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                {order.status}
              </span>
              <div className="mt-1 text-sm font-extrabold text-slate-900 tabular-nums">
                {formatINR(order.totalAmount)}
              </div>
            </div>
          </div>

          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">Shipment Timeline</h2>
            <div className="space-y-4 border-l-2 border-sky-200 pl-4">
              {order.shipmentEvents.map((ev) => (
                <div key={ev.id} className="relative">
                  <CheckCircle2 className="absolute -left-[25px] top-0.5 h-4 w-4 rounded-full bg-white text-sky-600" />
                  <div className="text-xs font-extrabold text-slate-900">
                    {ev.status} — {ev.location}
                  </div>
                  <div className="text-xs text-slate-600">{ev.description}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    {new Date(ev.timestamp).toLocaleString("en-IN")}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Packed Items</h3>
            <ul className="space-y-1 text-xs text-slate-700">
              {order.items.map((i) => (
                <li key={i.id}>
                  <span className="font-mono font-bold">{i.mpn}</span> ({i.sku}) — {i.name} × {i.quantity}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-sm">Loading tracking...</div>}>
      <TrackOrderInner />
    </Suspense>
  );
}
