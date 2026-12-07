"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { formatINR } from "@/lib/pricing";
import { useStore } from "@/components/StoreProvider";
import { CustomerAuthGuard } from "@/components/CustomerAuthGuard";

interface OrderItem {
  id: string;
  sku: string;
  mpn: string;
  name: string;
  quantity: number;
  lineTotal: number;
}

interface OrderRow {
  id: string;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  totalAmount: number;
  trackingNumber: string | null;
  createdAt: string;
  items: OrderItem[];
  invoice: { invoiceNumber: string } | null;
}

function MyOrdersInner() {
  const { user } = useStore();
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [statusMsg, setStatusMsg] = useState("Loading orders...");

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    fetch("/api/orders")
      .then(async (r) => {
        if (cancelled) return;
        if (!r.ok) {
          setStatusMsg("Could not load orders.");
          return;
        }
        const d = await r.json();
        setOrders(d.orders || []);
        if ((d.orders || []).length === 0) setStatusMsg("No orders placed yet.");
        else setStatusMsg("");
      })
      .catch(() => {
        if (!cancelled) setStatusMsg("Could not load orders.");
      });
    return () => {
      cancelled = true;
    };
  }, [user]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-slate-900">My Orders</h1>
        <Link href="/account" className="text-xs font-bold text-sky-700 hover:underline">← Back to Account</Link>
      </div>

      {statusMsg && (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
          {statusMsg}
        </div>
      )}

      <div className="space-y-4">
        {orders.map((order) => (
          <div key={order.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <span className="font-mono text-sm font-extrabold text-slate-900">{order.orderNumber}</span>
                <span className="ml-3 rounded bg-sky-100 px-2 py-0.5 text-xs font-bold text-sky-800">{order.status}</span>
                <span className="ml-2 text-xs text-slate-500">
                  {new Date(order.createdAt).toLocaleDateString("en-IN")}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-base font-extrabold text-slate-900 tabular-nums">
                  {formatINR(order.totalAmount)}
                </span>
                <Link
                  href={`/track-order?orderNumber=${encodeURIComponent(order.orderNumber)}`}
                  className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white"
                >
                  Track Shipment
                </Link>
              </div>
            </div>
            <div className="mt-3 space-y-1 text-xs text-slate-700">
              {order.items.map((item) => (
                <div key={item.id} className="flex justify-between">
                  <span>
                    <strong className="font-mono">{item.mpn}</strong> — {item.name} × {item.quantity}
                  </span>
                  <span className="font-semibold tabular-nums">{formatINR(item.lineTotal)}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function MyOrdersPage() {
  return (
    <CustomerAuthGuard
      title="Sign In to View Your Orders"
      description="Access your VEYON order history, dispatch tracking, and PO references."
    >
      <MyOrdersInner />
    </CustomerAuthGuard>
  );
}
