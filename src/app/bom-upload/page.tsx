"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/components/StoreProvider";
import { formatINR } from "@/lib/pricing";
import { FileSpreadsheet, Upload, ShoppingCart, Send } from "lucide-react";

interface ParsedLine {
  mpn: string;
  quantity: number;
  description?: string;
}

interface MatchItem {
  requestedMpn: string;
  quantity: number;
  requestedDescription: string;
  matched: boolean;
  product: {
    id: string;
    sku: string;
    mpn: string;
    slug: string;
    name: string;
    brandName: string;
    hsnCode: string;
    gstPercent: number;
    moq: number;
    availableStock: number;
    sellingPrice: number;
    dealerPrice: number;
    wholesalePrice: number;
    quantityPricing: string;
  } | null;
}

export default function BomUploadPage() {
  const router = useRouter();
  const { user, addToCart, showToast } = useStore();
  const [filename, setFilename] = useState("panel_bom_sample.csv");
  const [bomText, setBomText] = useState(
    "6ES7214-1AG40-0XB0, 2, Main PLC CPU\nNDR-240-24, 2, 24VDC 10A SMPS\nVFD015EL43A, 3, Conveyor Drive 1.5kW\nLC1D18M7, 6, Motor Contactor\nCUSTOM-PANEL-BUSBAR-400A, 1, Copper Busbar Assembly"
  );
  const [matches, setMatches] = useState<MatchItem[]>([]);
  const [contactName, setContactName] = useState(user?.name || "");
  const [contactEmail, setContactEmail] = useState(user?.email || "");
  const [contactPhone, setContactPhone] = useState(user?.phone || "");
  const [companyName, setCompanyName] = useState(user?.companyName || "");
  const [submitting, setSubmitting] = useState(false);

  const parseCsvText = (raw: string): ParsedLine[] => {
    return raw
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line && !line.toLowerCase().startsWith("mpn,"))
      .map((line) => {
        const parts = line.split(/[,\t;]/).map((s) => s.trim());
        return {
          mpn: parts[0] || "",
          quantity: Math.max(1, Number(parts[1]) || 1),
          description: parts.slice(2).join(" "),
        };
      })
      .filter((l) => l.mpn);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFilename(file.name);
    const text = await file.text();
    setBomText(text);
  };

  const runBomMatch = async () => {
    const lines = parseCsvText(bomText);
    const res = await fetch("/api/bom/match", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lines }),
    });
    const data = await res.json();
    setMatches(data.results || []);
  };

  const addMatchedToCart = () => {
    let count = 0;
    for (const m of matches) {
      if (m.matched && m.product && m.product.availableStock >= m.quantity) {
        const p = m.product;
        addToCart(
          {
            productId: p.id,
            sku: p.sku,
            mpn: p.mpn,
            slug: p.slug,
            name: p.name,
            brandName: p.brandName,
            image: `/api/assets/product/${p.sku}`,
            hsnCode: p.hsnCode,
            gstPercent: p.gstPercent,
            moq: p.moq,
            availableStock: p.availableStock,
            sellingPrice: p.sellingPrice,
            dealerPrice: p.dealerPrice,
            wholesalePrice: p.wholesalePrice,
            quantityPricing: p.quantityPricing,
          },
          m.quantity
        );
        count++;
      }
    }
    showToast(`Added ${count} matched BOM lines to cart`);
  };

  const submitBomAsRfq = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const lines = parseCsvText(bomText);
      const res = await fetch("/api/rfq", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contactName: contactName || user?.name || "Engineering Buyer",
          contactEmail: contactEmail || user?.email || "buyer@example.com",
          contactPhone: contactPhone || user?.phone || "+91-98000-00000",
          companyName: companyName || user?.companyName,
          source: "BOM_UPLOAD",
          bomFilename: filename,
          items: lines,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        showToast(`BOM Quote ${data.rfq.rfqNumber} submitted!`);
        router.push("/account/quotations");
      } else {
        showToast(data.error || "Failed to submit BOM");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
          <FileSpreadsheet className="h-6 w-6 text-sky-700" /> BOM Upload &amp; Automated Part Matching
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Upload a CSV Bill of Materials or paste rows (`MPN, Quantity, Description`) to instantly match VEYON inventory and generate a project quotation.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-800 hover:bg-slate-100">
              <Upload className="h-4 w-4 text-sky-700" /> Upload CSV File
              <input type="file" accept=".csv,.txt" onChange={handleFileUpload} className="hidden" />
            </label>
            <span className="font-mono text-xs text-slate-500">{filename}</span>
          </div>

          <textarea
            rows={8}
            value={bomText}
            onChange={(e) => setBomText(e.target.value)}
            className="w-full rounded-lg border border-slate-300 p-3 font-mono text-xs text-slate-800 focus:border-sky-600 focus:outline-none"
            placeholder="MPN, Quantity, Description"
          />

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={runBomMatch}
              className="rounded-lg bg-slate-900 px-5 py-2.5 text-xs font-bold text-white hover:bg-slate-800"
            >
              Match BOM Against Catalog
            </button>
            {matches.length > 0 && (
              <button
                type="button"
                onClick={addMatchedToCart}
                className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-amber-400"
              >
                <ShoppingCart className="h-4 w-4" /> Add In-Stock Matches to Cart
              </button>
            )}
          </div>
        </div>

        {/* Submit BOM as Formal RFQ */}
        <form
          onSubmit={submitBomAsRfq}
          className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-3"
        >
          <h2 className="text-base font-extrabold text-slate-900">Submit BOM for Project Quotation</h2>
          <p className="text-xs text-slate-500">
            Includes both matched SKUs and unmatched custom items for our sourcing engineers.
          </p>
          <input
            required
            value={contactName}
            onChange={(e) => setContactName(e.target.value)}
            placeholder="Contact Name *"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
          <input
            required
            type="email"
            value={contactEmail}
            onChange={(e) => setContactEmail(e.target.value)}
            placeholder="Work Email *"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
          <input
            required
            value={contactPhone}
            onChange={(e) => setContactPhone(e.target.value)}
            placeholder="Phone *"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
          <input
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            placeholder="Company Name"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-sky-700 px-4 py-2.5 text-xs font-bold text-white hover:bg-sky-600"
          >
            <Send className="h-3.5 w-3.5" /> {submitting ? "Submitting..." : "Submit BOM as Formal RFQ"}
          </button>
        </form>
      </div>

      {matches.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm overflow-x-auto">
          <h3 className="text-sm font-extrabold text-slate-900 mb-3">
            BOM Match Summary ({matches.filter((m) => m.matched).length} matched / {matches.length} total lines)
          </h3>
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <th className="p-2.5">BOM MPN</th>
                <th className="p-2.5">Qty</th>
                <th className="p-2.5">Status</th>
                <th className="p-2.5">Catalog Match</th>
                <th className="p-2.5">Dealer / List Price</th>
                <th className="p-2.5">Stock</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {matches.map((m, idx) => (
                <tr key={idx}>
                  <td className="p-2.5 font-mono font-bold">{m.requestedMpn}</td>
                  <td className="p-2.5 font-bold tabular-nums">{m.quantity}</td>
                  <td className="p-2.5">
                    {m.matched ? (
                      <span className="rounded bg-emerald-100 px-2 py-0.5 font-bold text-emerald-800">MATCHED</span>
                    ) : (
                      <span className="rounded bg-amber-100 px-2 py-0.5 font-bold text-amber-800">CUSTOM RFQ</span>
                    )}
                  </td>
                  <td className="p-2.5">{m.product?.name || m.requestedDescription || "Manual sourcing"}</td>
                  <td className="p-2.5 tabular-nums font-semibold">
                    {m.product ? formatINR(m.product.dealerPrice) : "Quoted on RFQ"}
                  </td>
                  <td className="p-2.5">{m.product ? `${m.product.availableStock} pcs` : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
