"use client";

import React, { useState, useEffect } from "react";
import { formatINR } from "@/lib/pricing";

export function AdminInventoryTab({ onToast }: { onToast: (m: string) => void }) {
  const [products, setProducts] = useState<{ id: string; sku: string; mpn: string; name: string; availableStock: number; reservedStock: number; warehouseLocation: string; warehouse?: { code: string } | null }[]>([]);
  const [movements, setMovements] = useState<{ id: string; type: string; quantity: number; referenceType: string; notes: string; createdAt: string; product: { sku: string } }[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [adjType, setAdjType] = useState<"IN" | "OUT" | "ADJUST">("IN");
  const [qty, setQty] = useState(10);
  const [notes, setNotes] = useState("Cycle count restock");

  const effectiveSelectedId = selectedId || products[0]?.id || "";

  const load = async () => {
    const res = await fetch("/api/admin/inventory");
    if (res.ok) {
      const d = await res.json();
      setProducts(d.products || []);
      setMovements(d.movements || []);
    }
  };

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/inventory")
      .then((res) => (res.ok ? res.json() : null))
      .then((d) => {
        if (!cancelled && d) {
          setProducts(d.products || []);
          setMovements(d.movements || []);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const adjust = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!effectiveSelectedId) return;
    const res = await fetch("/api/admin/inventory", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: effectiveSelectedId, type: adjType, quantity: qty, notes }),
    });
    if (res.ok) {
      onToast("Inventory ledger updated");
      load();
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={adjust} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm flex flex-wrap items-end gap-3">
        <div className="flex-1 min-w-[220px]">
          <label className="block text-xs font-bold text-slate-600 mb-1">SKU / Product</label>
          <select value={effectiveSelectedId} onChange={(e) => setSelectedId(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs">
            {products.map((p) => (
              <option key={p.id} value={p.id}>{p.sku} — {p.name} ({p.availableStock} avail)</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-600 mb-1">Movement</label>
          <select value={adjType} onChange={(e) => setAdjType(e.target.value as "IN" | "OUT" | "ADJUST")} className="rounded-lg border border-slate-300 px-3 py-2 text-xs">
            <option value="IN">Stock IN (+)</option>
            <option value="OUT">Stock OUT (-)</option>
            <option value="ADJUST">Set Exact Qty</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-600 mb-1">Qty</label>
          <input type="number" min={0} value={qty} onChange={(e) => setQty(Number(e.target.value))} className="w-24 rounded-lg border border-slate-300 px-3 py-2 text-xs font-bold" />
        </div>
        <div className="flex-1 min-w-[180px]">
          <label className="block text-xs font-bold text-slate-600 mb-1">Notes</label>
          <input value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs" />
        </div>
        <button type="submit" className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-bold text-white">Post Movement</button>
      </form>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm overflow-x-auto">
          <h3 className="text-sm font-extrabold mb-3">Warehouse Stock Levels</h3>
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 border-b">
              <tr><th className="p-2">SKU</th><th className="p-2">Hub / Bin</th><th className="p-2">Avail</th><th className="p-2">Reserved</th></tr>
            </thead>
            <tbody className="divide-y">
              {products.map((p) => (
                <tr key={p.id}>
                  <td className="p-2 font-mono font-bold">{p.sku}</td>
                  <td className="p-2">{p.warehouse?.code || "WH-CBE-01"} ({p.warehouseLocation})</td>
                  <td className="p-2 font-bold text-emerald-700">{p.availableStock}</td>
                  <td className="p-2 text-amber-700">{p.reservedStock}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm overflow-x-auto">
          <h3 className="text-sm font-extrabold mb-3">Recent Stock Movements</h3>
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 border-b">
              <tr><th className="p-2">SKU</th><th className="p-2">Type</th><th className="p-2">Qty</th><th className="p-2">Reference / Notes</th></tr>
            </thead>
            <tbody className="divide-y">
              {movements.map((m) => (
                <tr key={m.id}>
                  <td className="p-2 font-mono font-bold">{m.product.sku}</td>
                  <td className="p-2 font-bold">{m.type}</td>
                  <td className="p-2 tabular-nums">{m.quantity}</td>
                  <td className="p-2 text-slate-600">{m.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function AdminProcurementTab({ onToast }: { onToast: (m: string) => void }) {
  const [suppliers, setSuppliers] = useState<{ id: string; name: string; code: string; contactPerson: string; email: string; paymentTerms: string; leadTimeDays: number }[]>([]);
  const [pos, setPos] = useState<{ id: string; poNumber: string; status: string; totalAmount: number; supplier: { name: string }; items: { id: string; quantity: number; product: { sku: string } }[] }[]>([]);

  const load = async () => {
    const [sRes, pRes] = await Promise.all([
      fetch("/api/admin/suppliers"),
      fetch("/api/admin/purchase-orders"),
    ]);
    if (sRes.ok) setSuppliers((await sRes.json()).suppliers || []);
    if (pRes.ok) setPos((await pRes.json()).purchaseOrders || []);
  };

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetch("/api/admin/suppliers").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/admin/purchase-orders").then((r) => (r.ok ? r.json() : null)),
    ]).then(([sData, pData]) => {
      if (cancelled) return;
      if (sData) setSuppliers(sData.suppliers || []);
      if (pData) setPos(pData.purchaseOrders || []);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const markReceived = async (id: string) => {
    const res = await fetch("/api/admin/purchase-orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status: "RECEIVED" }),
    });
    if (res.ok) {
      onToast("GRN received & warehouse stock incremented!");
      load();
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm overflow-x-auto">
        <h3 className="text-sm font-extrabold mb-3">Purchase Orders</h3>
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-50 border-b">
            <tr><th className="p-2">PO Number</th><th className="p-2">Supplier</th><th className="p-2">Items</th><th className="p-2">Total</th><th className="p-2">Status</th><th className="p-2">Action</th></tr>
          </thead>
          <tbody className="divide-y">
            {pos.map((po) => (
              <tr key={po.id}>
                <td className="p-2 font-mono font-bold">{po.poNumber}</td>
                <td className="p-2">{po.supplier.name}</td>
                <td className="p-2">{po.items.map((i) => `${i.product.sku}×${i.quantity}`).join(", ")}</td>
                <td className="p-2 font-bold tabular-nums">{formatINR(po.totalAmount)}</td>
                <td className="p-2"><span className="rounded bg-amber-100 px-2 py-0.5 font-bold text-amber-800">{po.status}</span></td>
                <td className="p-2">
                  {po.status !== "RECEIVED" && (
                    <button type="button" onClick={() => markReceived(po.id)} className="rounded bg-emerald-700 px-3 py-1 text-white font-bold">
                      Receive GRN
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm overflow-x-auto">
        <h3 className="text-sm font-extrabold mb-3">Approved Suppliers</h3>
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-50 border-b">
            <tr><th className="p-2">Code</th><th className="p-2">Supplier</th><th className="p-2">Contact</th><th className="p-2">Terms</th><th className="p-2">Lead Time</th></tr>
          </thead>
          <tbody className="divide-y">
            {suppliers.map((s) => (
              <tr key={s.id}>
                <td className="p-2 font-mono font-bold">{s.code}</td>
                <td className="p-2 font-semibold">{s.name}</td>
                <td className="p-2">{s.contactPerson} ({s.email})</td>
                <td className="p-2">{s.paymentTerms}</td>
                <td className="p-2">{s.leadTimeDays} days</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AdminBrandsTab({ onToast }: { onToast: (m: string) => void }) {
  const [brands, setBrands] = useState<{ id: string; name: string; country: string; isAuthorizedDistributor: boolean; authorizationNote: string | null; _count: { products: number } }[]>([]);

  const load = async () => {
    const res = await fetch("/api/admin/brands");
    if (res.ok) setBrands((await res.json()).brands || []);
  };

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/brands")
      .then((res) => (res.ok ? res.json() : null))
      .then((d) => {
        if (!cancelled && d) setBrands(d.brands || []);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const toggleAuth = async (id: string, current: boolean) => {
    const next = !current;
    const res = await fetch("/api/admin/brands", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id,
        isAuthorizedDistributor: next,
        authorizationNote: next
          ? "Verified Authorized Partner — certificate on file with VEYON compliance."
          : "Independent industrial supply — OEM authorization status not claimed unless verified.",
      }),
    });
    if (res.ok) {
      onToast("Updated brand authorization status");
      load();
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm overflow-x-auto">
      <h3 className="text-sm font-extrabold mb-1">Brand &amp; Distributor Compliance Management</h3>
      <p className="text-xs text-slate-500 mb-4">
        Only mark third-party OEMs as Authorized Distributor after legal verification.
      </p>
      <table className="w-full text-xs text-left">
        <thead className="bg-slate-50 border-b">
          <tr><th className="p-2">Brand</th><th className="p-2">Country</th><th className="p-2">SKUs</th><th className="p-2">Authorization Status</th><th className="p-2">Toggle</th></tr>
        </thead>
        <tbody className="divide-y">
          {brands.map((b) => (
            <tr key={b.id}>
              <td className="p-2 font-bold">{b.name}</td>
              <td className="p-2">{b.country}</td>
              <td className="p-2 tabular-nums">{b._count.products}</td>
              <td className="p-2">
                {b.isAuthorizedDistributor ? (
                  <span className="rounded bg-emerald-100 px-2 py-0.5 font-bold text-emerald-800">Verified Authorized</span>
                ) : (
                  <span className="rounded bg-slate-100 px-2 py-0.5 text-slate-600">Independent Supply</span>
                )}
              </td>
              <td className="p-2">
                <button type="button" onClick={() => toggleAuth(b.id, b.isAuthorizedDistributor)} className="rounded border border-slate-300 px-2.5 py-1 font-semibold hover:bg-slate-50">
                  {b.isAuthorizedDistributor ? "Revoke Verified" : "Verify Authorization"}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function AdminRfqsOrdersTab({ onToast }: { onToast: (m: string) => void }) {
  const [rfqs, setRfqs] = useState<{ id: string; rfqNumber: string; companyName: string | null; contactName: string; status: string; totalQuotedAmount: number | null; items: { id: string; requestedMpn: string; quantity: number; quotedUnitPrice: number | null }[] }[]>([]);
  const [orders, setOrders] = useState<{ id: string; orderNumber: string; customerName: string; companyName: string | null; status: string; totalAmount: number; invoice?: { invoiceNumber: string } | null }[]>([]);

  const load = async () => {
    const [rRes, oRes] = await Promise.all([fetch("/api/admin/rfqs"), fetch("/api/admin/orders")]);
    if (rRes.ok) setRfqs((await rRes.json()).rfqs || []);
    if (oRes.ok) setOrders((await oRes.json()).orders || []);
  };

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetch("/api/admin/rfqs").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/admin/orders").then((r) => (r.ok ? r.json() : null)),
    ]).then(([rData, oData]) => {
      if (cancelled) return;
      if (rData) setRfqs(rData.rfqs || []);
      if (oData) setOrders(oData.orders || []);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const markQuoted = async (rfq: (typeof rfqs)[0]) => {
    const res = await fetch("/api/admin/rfqs", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: rfq.id,
        status: "QUOTED",
        items: rfq.items.map((i) => ({
          id: i.id,
          quotedUnitPrice: i.quotedUnitPrice || 9500,
          leadTimeDays: 2,
        })),
      }),
    });
    if (res.ok) {
      onToast(`Quoted ${rfq.rfqNumber}`);
      load();
    }
  };

  const advanceOrder = async (id: string, status: string) => {
    const res = await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status, location: "VEYON Dispatch Center" }),
    });
    if (res.ok) {
      onToast(`Order updated to ${status}`);
      load();
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm overflow-x-auto">
        <h3 className="text-sm font-extrabold mb-3">Sales Orders &amp; GST Dispatch</h3>
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-50 border-b">
            <tr><th className="p-2">Order #</th><th className="p-2">Customer</th><th className="p-2">GST Invoice</th><th className="p-2">Amount</th><th className="p-2">Status</th><th className="p-2">Fulfillment</th></tr>
          </thead>
          <tbody className="divide-y">
            {orders.map((o) => (
              <tr key={o.id}>
                <td className="p-2 font-mono font-bold">{o.orderNumber}</td>
                <td className="p-2">{o.companyName || o.customerName}</td>
                <td className="p-2 font-mono">{o.invoice?.invoiceNumber || "—"}</td>
                <td className="p-2 font-bold tabular-nums">{formatINR(o.totalAmount)}</td>
                <td className="p-2"><span className="rounded bg-sky-100 px-2 py-0.5 font-bold text-sky-800">{o.status}</span></td>
                <td className="p-2 flex gap-1.5">
                  <button type="button" onClick={() => advanceOrder(o.id, "PACKED")} className="rounded border px-2 py-1">Pack</button>
                  <button type="button" onClick={() => advanceOrder(o.id, "SHIPPED")} className="rounded bg-slate-900 text-white px-2 py-1">Ship</button>
                  <button type="button" onClick={() => advanceOrder(o.id, "DELIVERED")} className="rounded bg-emerald-700 text-white px-2 py-1">Deliver</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm overflow-x-auto">
        <h3 className="text-sm font-extrabold mb-3">Quotation &amp; RFQ Pipeline</h3>
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-50 border-b">
            <tr><th className="p-2">RFQ #</th><th className="p-2">Buyer</th><th className="p-2">Parts</th><th className="p-2">Status</th><th className="p-2">Action</th></tr>
          </thead>
          <tbody className="divide-y">
            {rfqs.map((r) => (
              <tr key={r.id}>
                <td className="p-2 font-mono font-bold">{r.rfqNumber}</td>
                <td className="p-2">{r.companyName || r.contactName}</td>
                <td className="p-2">{r.items.map((i) => `${i.requestedMpn}×${i.quantity}`).join(", ")}</td>
                <td className="p-2"><span className="rounded bg-amber-100 px-2 py-0.5 font-bold text-amber-800">{r.status}</span></td>
                <td className="p-2">
                  {r.status !== "QUOTED" && (
                    <button type="button" onClick={() => markQuoted(r)} className="rounded bg-sky-700 px-3 py-1 font-bold text-white">
                      Issue Quote
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AdminErpTab({ onToast }: { onToast: (m: string) => void }) {
  const [keys, setKeys] = useState<{ id: string; name: string; keyValue: string; scopes: string; isActive: boolean }[]>([]);
  const [logs, setLogs] = useState<{ id: string; direction: string; endpoint: string; method: string; statusCode: number; payloadSummary: string; createdAt: string }[]>([]);
  const [keyName, setKeyName] = useState("Tally / SAP Connector");
  const [testOutput, setTestOutput] = useState<string>("");

  const load = async () => {
    const res = await fetch("/api/admin/erp");
    if (res.ok) {
      const d = await res.json();
      setKeys(d.keys || []);
      setLogs(d.logs || []);
    }
  };

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/erp")
      .then((res) => (res.ok ? res.json() : null))
      .then((d) => {
        if (!cancelled && d) {
          setKeys(d.keys || []);
          setLogs(d.logs || []);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const issueKey = async () => {
    const res = await fetch("/api/admin/erp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: keyName }),
    });
    if (res.ok) {
      onToast("Issued new ERP API key");
      load();
    }
  };

  const testEndpoint = async (path: string) => {
    const activeKey = keys[0]?.keyValue || "veyon_erp_live_demo_key_2026";
    const res = await fetch(path, { headers: { "x-api-key": activeKey } });
    const text = await res.text();
    setTestOutput(text.slice(0, 1200));
    load();
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-extrabold">ERP REST API Keys (Header: <span className="font-mono">x-api-key</span>)</h3>
            <p className="text-xs text-slate-500">Endpoints: /api/erp/v1/products, /api/erp/v1/inventory, /api/erp/v1/orders, /api/erp/v1/invoices</p>
          </div>
          <div className="flex gap-2">
            <input value={keyName} onChange={(e) => setKeyName(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs" />
            <button type="button" onClick={issueKey} className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white">Issue Key</button>
          </div>
        </div>
        <div className="space-y-2 text-xs">
          {keys.map((k) => (
            <div key={k.id} className="flex flex-wrap items-center justify-between rounded-lg bg-slate-50 border border-slate-200 px-3 py-2">
              <span className="font-bold">{k.name}</span>
              <code className="font-mono text-sky-700">{k.keyValue}</code>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-2 pt-2">
          <button type="button" onClick={() => testEndpoint("/api/erp/v1/products")} className="rounded bg-sky-700 px-3 py-1.5 text-xs font-bold text-white">Test GET /erp/v1/products</button>
          <button type="button" onClick={() => testEndpoint("/api/erp/v1/inventory")} className="rounded bg-sky-700 px-3 py-1.5 text-xs font-bold text-white">Test GET /erp/v1/inventory</button>
          <button type="button" onClick={() => testEndpoint("/api/erp/v1/orders")} className="rounded bg-sky-700 px-3 py-1.5 text-xs font-bold text-white">Test GET /erp/v1/orders</button>
          <button type="button" onClick={() => testEndpoint("/api/erp/v1/invoices")} className="rounded bg-sky-700 px-3 py-1.5 text-xs font-bold text-white">Test GET /erp/v1/invoices</button>
        </div>
        {testOutput && (
          <pre className="max-h-52 overflow-auto rounded-lg bg-slate-950 p-3 font-mono text-[11px] text-emerald-400">
            {testOutput}
          </pre>
        )}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm overflow-x-auto">
        <h3 className="text-sm font-extrabold mb-3">ERP Integration Sync Audit Log</h3>
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-50 border-b">
            <tr><th className="p-2">Direction</th><th className="p-2">Endpoint</th><th className="p-2">Status</th><th className="p-2">Summary</th><th className="p-2">Time</th></tr>
          </thead>
          <tbody className="divide-y">
            {logs.map((l) => (
              <tr key={l.id}>
                <td className="p-2 font-bold">{l.direction}</td>
                <td className="p-2 font-mono">{l.method} {l.endpoint}</td>
                <td className="p-2 font-mono font-bold text-emerald-700">{l.statusCode}</td>
                <td className="p-2">{l.payloadSummary}</td>
                <td className="p-2 text-slate-400">{new Date(l.createdAt).toLocaleTimeString("en-IN")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
