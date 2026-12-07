"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { formatINR } from "@/lib/pricing";
import { useStore } from "@/components/StoreProvider";
import { CustomerAuthGuard } from "@/components/CustomerAuthGuard";

interface RfqRow {
  id: string;
  rfqNumber: string;
  source: string;
  status: string;
  bomFilename: string | null;
  totalQuotedAmount: number | null;
  createdAt: string;
  items: {
    id: string;
    requestedMpn: string;
    description: string | null;
    quantity: number;
    quotedUnitPrice: number | null;
    matchedStatus: string;
  }[];
}

function MyQuotationsInner() {
  const { user } = useStore();
  const [rfqs, setRfqs] = useState<RfqRow[]>([]);
  const [msg, setMsg] = useState("Loading quotations...");

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    fetch("/api/rfq")
      .then(async (r) => {
        if (cancelled) return;
        if (!r.ok) {
          setMsg("Failed to load quotations.");
          return;
        }
        const d = await r.json();
        setRfqs(d.rfqs || []);
        setMsg((d.rfqs || []).length === 0 ? "No RFQs submitted yet." : "");
      })
      .catch(() => {
        if (!cancelled) setMsg("Failed to load quotations.");
      });
    return () => {
      cancelled = true;
    };
  }, [user]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-slate-900">My Quotations &amp; RFQs</h1>
        <Link href="/rfq" className="rounded-lg bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950">
          + New RFQ
        </Link>
      </div>

      {msg && <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">{msg}</div>}

      <div className="space-y-4">
        {rfqs.map((rfq) => (
          <div key={rfq.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <span className="font-mono text-sm font-extrabold text-slate-900">{rfq.rfqNumber}</span>
                <span className="ml-2 rounded bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800">{rfq.status}</span>
                <span className="ml-2 rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-600">{rfq.source}</span>
                {rfq.bomFilename && <span className="ml-2 font-mono text-xs text-slate-500">{rfq.bomFilename}</span>}
              </div>
              {rfq.totalQuotedAmount && (
                <div className="text-sm font-extrabold text-emerald-700 tabular-nums">
                  Quoted Total: {formatINR(rfq.totalQuotedAmount)}
                </div>
              )}
            </div>
            <div className="mt-3 space-y-1 text-xs">
              {rfq.items.map((item) => (
                <div key={item.id} className="flex justify-between text-slate-700">
                  <span>
                    <strong className="font-mono">{item.requestedMpn}</strong> ({item.matchedStatus}) — {item.description} × {item.quantity}
                  </span>
                  <span className="font-semibold tabular-nums">
                    {item.quotedUnitPrice ? `${formatINR(item.quotedUnitPrice)} / ea` : "Pending quote"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function MyQuotationsPage() {
  return (
    <CustomerAuthGuard
      title="Sign In to View Quotations"
      description="Track your submitted BOM uploads, RFQ line items, and quoted pricing."
    >
      <MyQuotationsInner />
    </CustomerAuthGuard>
  );
}
