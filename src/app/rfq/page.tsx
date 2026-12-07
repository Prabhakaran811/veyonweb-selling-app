"use client";

import React, { useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useStore } from "@/components/StoreProvider";
import { Plus, Trash2, Send } from "lucide-react";

function RfqFormInner() {
  const sp = useSearchParams();
  const router = useRouter();
  const { user, showToast } = useStore();

  const [contactName, setContactName] = useState(user?.name || "");
  const [contactEmail, setContactEmail] = useState(user?.email || "");
  const [contactPhone, setContactPhone] = useState(user?.phone || "");
  const [companyName, setCompanyName] = useState(user?.companyName || "");
  const [gstin, setGstin] = useState(user?.gstin || "");
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState([
    {
      mpn: sp.get("mpn") || "6ES7214-1AG40-0XB0",
      quantity: Number(sp.get("qty")) || 10,
      description: "",
      targetPrice: "",
    },
  ]);
  const [submitting, setSubmitting] = useState(false);
  const [createdRfq, setCreatedRfq] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/rfq", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contactName,
          contactEmail,
          contactPhone,
          companyName,
          gstin,
          notes,
          source: "RFQ_FORM",
          items: items.map((i) => ({
            mpn: i.mpn,
            quantity: Number(i.quantity) || 1,
            description: i.description,
            targetPrice: i.targetPrice ? Number(i.targetPrice) : undefined,
          })),
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setCreatedRfq(data.rfq.rfqNumber);
        showToast(`RFQ ${data.rfq.rfqNumber} submitted!`);
      } else {
        showToast(data.error || "Failed to submit RFQ");
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (createdRfq) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <div className="rounded-2xl border border-emerald-200 bg-white p-8 text-center shadow-sm">
          <div className="text-xs font-bold uppercase tracking-wider text-emerald-700">RFQ Recorded</div>
          <h1 className="mt-2 text-2xl font-extrabold text-slate-900">{createdRfq}</h1>
          <p className="mt-2 text-sm text-slate-600">
            Our industrial procurement desk will respond with finalized B2B pricing, GST breakdown, and dispatch lead times.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => router.push("/account/quotations")}
              className="rounded-lg bg-slate-900 px-5 py-2.5 text-xs font-bold text-white"
            >
              View My Quotations
            </button>
            <button
              type="button"
              onClick={() => setCreatedRfq(null)}
              className="rounded-lg border border-slate-300 px-5 py-2.5 text-xs font-bold text-slate-700"
            >
              Submit Another RFQ
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-2xl font-extrabold text-slate-900">Request for Quotation (RFQ)</h1>
      <p className="text-sm text-slate-600 mt-1 mb-6">
        Get custom project pricing, dealer slabs, and delivery commitments for bulk orders or non-stock OEM parts.
      </p>

      <form onSubmit={handleSubmit} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <input required value={contactName} onChange={(e) => setContactName(e.target.value)} placeholder="Contact Name *" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          <input required type="email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} placeholder="Work Email *" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          <input required value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} placeholder="Phone *" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          <input value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="Company Name" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          <input value={gstin} onChange={(e) => setGstin(e.target.value)} placeholder="GSTIN (Optional, e.g. 27AABCA1234F1Z2)" className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono sm:col-span-2" />
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-slate-900">Requested Parts</h2>
            <button
              type="button"
              onClick={() => setItems((prev) => [...prev, { mpn: "", quantity: 1, description: "", targetPrice: "" }])}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-bold"
            >
              <Plus className="h-3.5 w-3.5" /> Add Part
            </button>
          </div>
          {items.map((item, idx) => (
            <div key={idx} className="grid gap-2 sm:grid-cols-12 items-center">
              <input
                required
                value={item.mpn}
                onChange={(e) => {
                  const next = [...items];
                  next[idx].mpn = e.target.value;
                  setItems(next);
                }}
                placeholder="MPN / SKU *"
                className="sm:col-span-4 rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs"
              />
              <input
                type="number"
                min={1}
                value={item.quantity}
                onChange={(e) => {
                  const next = [...items];
                  next[idx].quantity = Number(e.target.value) || 1;
                  setItems(next);
                }}
                placeholder="Qty"
                className="sm:col-span-2 rounded-lg border border-slate-300 px-3 py-2 text-xs font-bold"
              />
              <input
                value={item.description}
                onChange={(e) => {
                  const next = [...items];
                  next[idx].description = e.target.value;
                  setItems(next);
                }}
                placeholder="Description / Specs"
                className="sm:col-span-3 rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
              <input
                type="number"
                value={item.targetPrice}
                onChange={(e) => {
                  const next = [...items];
                  next[idx].targetPrice = e.target.value;
                  setItems(next);
                }}
                placeholder="Target ₹"
                className="sm:col-span-2 rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
              <button
                type="button"
                onClick={() => items.length > 1 && setItems((p) => p.filter((_, i) => i !== idx))}
                className="sm:col-span-1 flex justify-center text-slate-400 hover:text-rose-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>

        <textarea
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Delivery schedule, panel project notes, or payment terms..."
          className="w-full rounded-lg border border-slate-300 p-3 text-sm"
        />

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-6 py-3 text-sm font-extrabold text-slate-950 hover:bg-amber-400"
        >
          <Send className="h-4 w-4" /> {submitting ? "Submitting RFQ..." : "Submit Request for Quotation"}
        </button>
      </form>
    </div>
  );
}

export default function RfqPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-sm">Loading RFQ form...</div>}>
      <RfqFormInner />
    </Suspense>
  );
}
