"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useStore } from "@/components/StoreProvider";
import {
  formatINR,
  resolveUnitPrice,
  calculateGstBreakdown,
  INDIAN_STATES,
  SELLER_STATE_CODE,
} from "@/lib/pricing";
import { CheckCircle2, FileText } from "lucide-react";

interface CheckoutFormOverrides {
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  companyName?: string;
  gstin?: string;
  poReference?: string;
  shippingState?: string;
  shippingAddress?: string;
  paymentMethod?: string;
}

export default function CheckoutPage() {
  const { user, cart, clearCart, showToast } = useStore();
  const [form, setForm] = useState<CheckoutFormOverrides>({});
  const [submitting, setSubmitting] = useState(false);
  const [placed, setPlaced] = useState<{
    order: { orderNumber: string; trackingNumber: string; totalAmount: number };
    invoice: { invoiceNumber: string };
  } | null>(null);

  const customerName = form.customerName ?? user?.name ?? "";
  const customerEmail = form.customerEmail ?? user?.email ?? "";
  const customerPhone = form.customerPhone ?? user?.phone ?? "";
  const companyName = form.companyName ?? user?.companyName ?? "";
  const gstin = form.gstin ?? user?.gstin ?? "";
  const poReference = form.poReference ?? "";
  const shippingState = form.shippingState ?? user?.stateCode ?? SELLER_STATE_CODE;
  const shippingAddress = form.shippingAddress ?? user?.shippingAddress ?? "";
  const paymentMethod = form.paymentMethod ?? "UPI / NEFT";

  const setField = <K extends keyof CheckoutFormOverrides>(key: K, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  let subtotal = 0;
  let cgst = 0;
  let sgst = 0;
  let igst = 0;

  for (const item of cart) {
    const { unitPrice } = resolveUnitPrice({
      sellingPrice: item.sellingPrice,
      dealerPrice: item.dealerPrice,
      wholesalePrice: item.wholesalePrice,
      quantityPricingRaw: item.quantityPricing,
      quantity: item.quantity,
      userRole: user?.role,
    });
    const lineSub = unitPrice * item.quantity;
    const gst = calculateGstBreakdown({
      lineSubtotal: lineSub,
      gstPercent: item.gstPercent,
      buyerStateCode: shippingState,
    });
    subtotal += lineSub;
    cgst += gst.cgst;
    sgst += gst.sgst;
    igst += gst.igst;
  }

  const shippingCost = subtotal >= 15000 || subtotal === 0 ? 0 : 350;
  const grandTotal = subtotal + cgst + sgst + igst + shippingCost;

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          companyName,
          gstin,
          poReference,
          shippingState,
          shippingAddress,
          billingAddress: shippingAddress,
          paymentMethod,
          items: cart.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Checkout failed");
        return;
      }
      clearCart();
      setPlaced(data);
      showToast(`Order ${data.order.orderNumber} confirmed!`);
    } finally {
      setSubmitting(false);
    }
  };

  if (placed) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <div className="rounded-2xl border border-emerald-200 bg-white p-8 text-center shadow-sm space-y-4">
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
          <h1 className="text-2xl font-extrabold text-slate-900">Order Confirmed &amp; Stock Reserved</h1>
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-xs space-y-1.5">
            <div><strong>Order Number:</strong> <span className="font-mono font-bold">{placed.order.orderNumber}</span></div>
            <div><strong>GST Tax Invoice:</strong> <span className="font-mono font-bold text-sky-700">{placed.invoice.invoiceNumber}</span></div>
            <div><strong>AWB Tracking ID:</strong> <span className="font-mono">{placed.order.trackingNumber}</span></div>
            <div><strong>Total Paid / Billed:</strong> <span className="font-bold tabular-nums">{formatINR(placed.order.totalAmount)}</span></div>
          </div>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href={`/track-order?orderNumber=${encodeURIComponent(placed.order.orderNumber)}`}
              className="rounded-lg bg-slate-900 px-5 py-2.5 text-xs font-bold text-white"
            >
              Track Shipment
            </Link>
            <Link
              href="/account/invoices"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-5 py-2.5 text-xs font-bold text-slate-800"
            >
              <FileText className="h-3.5 w-3.5" /> View GST Invoices
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-extrabold text-slate-900 mb-4">B2B / B2C GST Checkout</h1>

      {!user && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-xs text-sky-900">
          <span>
            <strong>B2B / Returning Customer?</strong> Sign in to apply Dealer/Wholesale tier pricing,
            prefill your saved GSTIN &amp; address, and link this invoice to your account.
          </span>
          <Link
            href="/account?next=/checkout"
            className="rounded-lg bg-slate-900 px-3.5 py-2 font-bold text-amber-400 hover:bg-slate-800 shrink-0"
          >
            Customer Sign In / Register
          </Link>
        </div>
      )}

      <form onSubmit={handleCheckout} className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <h2 className="text-base font-extrabold text-slate-900">Buyer &amp; Tax Invoice Details</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <input required value={customerName} onChange={(e) => setField("customerName", e.target.value)} placeholder="Full Name *" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <input required type="email" value={customerEmail} onChange={(e) => setField("customerEmail", e.target.value)} placeholder="Email *" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <input required value={customerPhone} onChange={(e) => setField("customerPhone", e.target.value)} placeholder="Phone *" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <input value={companyName} onChange={(e) => setField("companyName", e.target.value)} placeholder="Company Name (for B2B Tax Invoice)" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <input value={gstin} onChange={(e) => setField("gstin", e.target.value)} placeholder="Buyer GSTIN (15-digit)" className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono" />
            <input value={poReference} onChange={(e) => setField("poReference", e.target.value)} placeholder="Internal PO Number (Optional)" className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono" />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Place of Supply (Determines CGST+SGST vs IGST)</label>
            <select
              value={shippingState}
              onChange={(e) => setField("shippingState", e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              {INDIAN_STATES.map((s) => (
                <option key={s.code} value={s.code}>{s.name}</option>
              ))}
            </select>
          </div>

          <textarea
            required
            rows={3}
            value={shippingAddress}
            onChange={(e) => setField("shippingAddress", e.target.value)}
            placeholder="Factory / Site Delivery Address with PIN Code *"
            className="w-full rounded-lg border border-slate-300 p-3 text-sm"
          />

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Payment Method</label>
            <select
              value={paymentMethod}
              onChange={(e) => setField("paymentMethod", e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="UPI / NEFT">UPI / NEFT / RTGS Instant</option>
              <option value="Corporate Card">Corporate Debit / Credit Card</option>
              <option value="Credit Net 30">Approved B2B Credit (Net 30 Days)</option>
            </select>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm h-fit space-y-4">
          <h2 className="text-base font-extrabold text-slate-900">Tax Breakdown ({cart.length} SKUs)</h2>
          <div className="space-y-2 text-xs border-b border-slate-200 pb-4">
            <div className="flex justify-between">
              <span>Taxable Subtotal</span>
              <span className="font-bold tabular-nums">{formatINR(subtotal)}</span>
            </div>
            {shippingState === SELLER_STATE_CODE ? (
              <>
                <div className="flex justify-between text-slate-600">
                  <span>CGST (Intra-State TN)</span>
                  <span className="font-semibold tabular-nums">{formatINR(cgst)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>SGST (Intra-State TN)</span>
                  <span className="font-semibold tabular-nums">{formatINR(sgst)}</span>
                </div>
              </>
            ) : (
              <div className="flex justify-between text-slate-600">
                <span>IGST (Inter-State)</span>
                <span className="font-semibold tabular-nums">{formatINR(igst)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Shipping</span>
              <span className="font-bold tabular-nums">{shippingCost === 0 ? "FREE" : formatINR(shippingCost)}</span>
            </div>
          </div>
          <div className="flex justify-between text-lg font-extrabold text-slate-900">
            <span>Invoice Total</span>
            <span className="tabular-nums">{formatINR(grandTotal)}</span>
          </div>
          <button
            type="submit"
            disabled={submitting || cart.length === 0}
            className="w-full rounded-lg bg-amber-500 px-5 py-3 text-sm font-extrabold text-slate-950 hover:bg-amber-400 disabled:bg-slate-300"
          >
            {submitting ? "Placing Order & Generating GST Invoice..." : "Place Order & Generate Tax Invoice"}
          </button>
        </div>
      </form>
    </div>
  );
}
