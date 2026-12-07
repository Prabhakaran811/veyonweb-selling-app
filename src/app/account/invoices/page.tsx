"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { formatINR, safeJsonParse, SELLER_ADDRESS, SELLER_NAME } from "@/lib/pricing";
import { Printer } from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { CustomerAuthGuard } from "@/components/CustomerAuthGuard";

interface InvoiceRow {
  id: string;
  invoiceNumber: string;
  invoiceDate: string;
  sellerGstin: string;
  buyerGstin: string | null;
  buyerName: string;
  buyerAddress: string;
  placeOfSupply: string;
  subtotal: number;
  cgstTotal: number;
  sgstTotal: number;
  igstTotal: number;
  grandTotal: number;
  hsnSummary: string;
  status: string;
  order: { orderNumber: string; poReference: string | null };
}

function MyInvoicesInner() {
  const { user } = useStore();
  const [invoices, setInvoices] = useState<InvoiceRow[]>([]);
  const [msg, setMsg] = useState("Loading GST invoices...");

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    fetch("/api/invoices")
      .then(async (r) => {
        if (cancelled) return;
        if (!r.ok) {
          setMsg("Failed to load invoices.");
          return;
        }
        const d = await r.json();
        setInvoices(d.invoices || []);
        setMsg((d.invoices || []).length === 0 ? "No GST invoices issued yet." : "");
      })
      .catch(() => {
        if (!cancelled) setMsg("Failed to load invoices.");
      });
    return () => {
      cancelled = true;
    };
  }, [user]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 space-y-5">
      <div className="no-print flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-slate-900">My GST Tax Invoices</h1>
        <div className="flex gap-3">
          <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold">
            <Printer className="h-3.5 w-3.5" /> Print Invoice
          </button>
          <Link href="/account" className="text-xs font-bold text-sky-700 self-center hover:underline">← Account</Link>
        </div>
      </div>

      {msg && <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">{msg}</div>}

      <div className="space-y-6">
        {invoices.map((inv) => {
          const hsnRows = safeJsonParse<{ hsnCode: string; taxableValue: number; cgst: number; sgst: number; igst: number; totalTax: number }[]>(inv.hsnSummary, []);
          return (
            <div key={inv.id} className="rounded-2xl border border-slate-300 bg-white p-6 shadow-sm space-y-4">
              <div className="flex flex-wrap justify-between gap-4 border-b border-slate-200 pb-4">
                <div>
                  <div className="text-xs font-bold uppercase text-sky-700">Tax Invoice (GST Compliant)</div>
                  <div className="font-mono text-lg font-extrabold text-slate-900">{inv.invoiceNumber}</div>
                  <div className="text-xs text-slate-500">
                    Order: {inv.order.orderNumber} {inv.order.poReference ? `• PO: ${inv.order.poReference}` : ""} • Date:{" "}
                    {new Date(inv.invoiceDate).toLocaleDateString("en-IN")}
                  </div>
                </div>
                <div className="text-right text-xs">
                  <img
                    src="/veyon-logo.png"
                    alt={SELLER_NAME}
                    className="ml-auto mb-1.5 h-8 w-auto object-contain"
                  />
                  <div className="font-bold text-slate-900">{SELLER_NAME}</div>
                  <div className="text-[11px] text-slate-600 max-w-xs ml-auto">{SELLER_ADDRESS}</div>
                  <div className="font-mono text-slate-600 mt-0.5">Seller GSTIN: {inv.sellerGstin}</div>
                  <span className="mt-1 inline-block rounded bg-emerald-100 px-2 py-0.5 font-bold text-emerald-800">
                    {inv.status}
                  </span>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 text-xs">
                <div>
                  <div className="font-bold text-slate-500 uppercase">Billed To</div>
                  <div className="font-bold text-slate-900 mt-0.5">{inv.buyerName}</div>
                  <div className="text-slate-600">{inv.buyerAddress}</div>
                  {inv.buyerGstin && <div className="font-mono text-slate-700 mt-0.5">Buyer GSTIN: {inv.buyerGstin}</div>}
                </div>
                <div className="sm:text-right">
                  <div className="font-bold text-slate-500 uppercase">Place of Supply</div>
                  <div className="font-semibold text-slate-900 mt-0.5">{inv.placeOfSupply}</div>
                </div>
              </div>

              <table className="w-full text-left text-xs border border-slate-200">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="p-2 border-b">HSN Code</th>
                    <th className="p-2 border-b text-right">Taxable Value</th>
                    <th className="p-2 border-b text-right">CGST</th>
                    <th className="p-2 border-b text-right">SGST</th>
                    <th className="p-2 border-b text-right">IGST</th>
                    <th className="p-2 border-b text-right">Total Tax</th>
                  </tr>
                </thead>
                <tbody>
                  {hsnRows.map((h, i) => (
                    <tr key={i} className="border-b border-slate-100 tabular-nums">
                      <td className="p-2 font-mono font-bold">{h.hsnCode}</td>
                      <td className="p-2 text-right">{formatINR(h.taxableValue)}</td>
                      <td className="p-2 text-right">{formatINR(h.cgst)}</td>
                      <td className="p-2 text-right">{formatINR(h.sgst)}</td>
                      <td className="p-2 text-right">{formatINR(h.igst)}</td>
                      <td className="p-2 text-right font-semibold">{formatINR(h.totalTax)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="flex flex-wrap justify-end gap-6 text-xs pt-2">
                <span>Subtotal: <strong className="tabular-nums">{formatINR(inv.subtotal)}</strong></span>
                <span>CGST: <strong className="tabular-nums">{formatINR(inv.cgstTotal)}</strong></span>
                <span>SGST: <strong className="tabular-nums">{formatINR(inv.sgstTotal)}</strong></span>
                <span>IGST: <strong className="tabular-nums">{formatINR(inv.igstTotal)}</strong></span>
                <span className="text-base font-extrabold text-slate-900 tabular-nums">
                  Grand Total: {formatINR(inv.grandTotal)}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function MyInvoicesPage() {
  return (
    <CustomerAuthGuard
      title="Sign In to View GST Invoices"
      description="Download or print your HSN-wise CGST/SGST and IGST tax invoices."
    >
      <MyInvoicesInner />
    </CustomerAuthGuard>
  );
}
