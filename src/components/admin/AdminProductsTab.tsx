"use client";

import React, { useState, useEffect } from "react";
import { formatINR, safeJsonParse, SpecField } from "@/lib/pricing";
import { Plus, Trash2, Pencil } from "lucide-react";

interface AdminProduct {
  id: string;
  name: string;
  sku: string;
  mpn: string;
  description: string;
  specs: string;
  hsnCode: string;
  gstPercent: number;
  purchasePrice: number;
  sellingPrice: number;
  mrp: number;
  dealerPrice: number;
  wholesalePrice: number;
  moq: number;
  availableStock: number;
  reservedStock: number;
  warehouseLocation: string;
  brand: { id: string; name: string };
  category: { id: string; name: string };
}

interface AdminBrand {
  id: string;
  name: string;
}

interface AdminCategory {
  id: string;
  name: string;
  specTemplate: string;
  parent?: { name: string } | null;
}

export function AdminProductsTab({
  brands,
  categories,
  onToast,
}: {
  brands: AdminBrand[];
  categories: AdminCategory[];
  onToast: (m: string) => void;
}) {
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [showForm, setShowForm] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [mpn, setMpn] = useState("");
  const [brandId, setBrandId] = useState(brands[0]?.id || "");
  const [categoryId, setCategoryId] = useState(categories[0]?.id || "");
  const [description, setDescription] = useState("");
  const [hsnCode, setHsnCode] = useState("85371000");
  const [gstPercent, setGstPercent] = useState(18);
  const [purchasePrice, setPurchasePrice] = useState(8000);
  const [sellingPrice, setSellingPrice] = useState(11500);
  const [mrp, setMrp] = useState(13500);
  const [dealerPrice, setDealerPrice] = useState(10200);
  const [wholesalePrice, setWholesalePrice] = useState(9500);
  const [moq, setMoq] = useState(1);
  const [availableStock, setAvailableStock] = useState(20);
  const [warehouseLocation, setWarehouseLocation] = useState("A-01-01");
  const [specs, setSpecs] = useState<Record<string, string>>({});

  const effectiveBrandId = brandId || brands[0]?.id || "";
  const effectiveCategoryId = categoryId || categories[0]?.id || "";

  const loadProducts = async () => {
    const res = await fetch("/api/admin/products");
    if (res.ok) {
      const d = await res.json();
      setProducts(d.products || []);
    }
  };

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/products")
      .then((res) => (res.ok ? res.json() : null))
      .then((d) => {
        if (!cancelled && d) setProducts(d.products || []);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const selectedCat = categories.find((c) => c.id === effectiveCategoryId);
  const specFields = safeJsonParse<SpecField[]>(selectedCat?.specTemplate, []);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setSku("");
    setMpn("");
    setDescription("");
    setSpecs({});
  };

  const startEdit = (p: AdminProduct) => {
    setEditingId(p.id);
    setName(p.name);
    setSku(p.sku);
    setMpn(p.mpn);
    setBrandId(p.brand.id);
    setCategoryId(p.category.id);
    setDescription(p.description || "");
    setHsnCode(p.hsnCode);
    setGstPercent(p.gstPercent);
    setPurchasePrice(p.purchasePrice);
    setSellingPrice(p.sellingPrice);
    setMrp(p.mrp);
    setDealerPrice(p.dealerPrice);
    setWholesalePrice(p.wholesalePrice);
    setMoq(p.moq);
    setAvailableStock(p.availableStock);
    setWarehouseLocation(p.warehouseLocation);
    setSpecs(safeJsonParse<Record<string, string>>(p.specs, {}));
    setShowForm(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name,
      sku,
      mpn,
      brandId: effectiveBrandId,
      categoryId: effectiveCategoryId,
      description,
      hsnCode,
      gstPercent,
      purchasePrice,
      sellingPrice,
      mrp,
      dealerPrice,
      wholesalePrice,
      moq,
      availableStock,
      warehouseLocation,
      specs,
    };
    const res = await fetch(
      editingId ? `/api/admin/products/${editingId}` : "/api/admin/products",
      {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }
    );
    const d = await res.json();
    if (!res.ok) {
      onToast(d.error || "Failed to save product");
      return;
    }
    onToast(editingId ? `Updated SKU ${d.product.sku}` : `Created SKU ${d.product.sku}`);
    setShowForm(false);
    resetForm();
    loadProducts();
  };

  const handleDelete = async (id: string, pSku: string) => {
    const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    const d = await res.json().catch(() => ({}));
    if (res.ok) {
      onToast(`Deleted ${pSku}`);
      loadProducts();
    } else {
      onToast(d.error || `Cannot delete ${pSku}`);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900">Product Master ({products.length} SKUs)</h2>
          <p className="text-xs text-slate-500">Dynamic technical specification fields adapt automatically to selected category.</p>
        </div>
        <button
          type="button"
          onClick={() => {
            if (showForm) resetForm();
            setShowForm((v) => !v);
          }}
          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-bold text-white"
        >
          <Plus className="h-4 w-4 text-amber-400" /> {showForm ? "Close Form" : "Add New Product"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSave} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Product Name *" className="rounded-lg border border-slate-300 px-3 py-2 text-xs sm:col-span-2" />
            <input required value={sku} onChange={(e) => setSku(e.target.value)} placeholder="Internal SKU (e.g. VEY-PLC-900) *" className="rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs" />
            <input required value={mpn} onChange={(e) => setMpn(e.target.value)} placeholder="Manufacturer Part Number (MPN) *" className="rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs" />
            <select value={effectiveBrandId} onChange={(e) => setBrandId(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-xs">
              {brands.map((b) => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
            <select value={effectiveCategoryId} onChange={(e) => setCategoryId(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-xs">
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.parent ? `${c.parent.name} → ${c.name}` : c.name}</option>
              ))}
            </select>
          </div>

          <textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Technical product description..." className="w-full rounded-lg border border-slate-300 p-2.5 text-xs" />

          <div className="grid gap-3 sm:grid-cols-4 lg:grid-cols-8">
            <div>
              <label className="text-[10px] font-bold text-slate-500">HSN Code</label>
              <input value={hsnCode} onChange={(e) => setHsnCode(e.target.value)} className="w-full rounded border border-slate-300 px-2 py-1.5 font-mono text-xs" />
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-500">GST %</label>
              <input type="number" value={gstPercent} onChange={(e) => setGstPercent(Number(e.target.value))} className="w-full rounded border border-slate-300 px-2 py-1.5 text-xs" />
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-500">Purchase ₹</label>
              <input type="number" value={purchasePrice} onChange={(e) => setPurchasePrice(Number(e.target.value))} className="w-full rounded border border-slate-300 px-2 py-1.5 text-xs" />
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-500">Selling ₹</label>
              <input type="number" value={sellingPrice} onChange={(e) => setSellingPrice(Number(e.target.value))} className="w-full rounded border border-slate-300 px-2 py-1.5 text-xs" />
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-500">MRP ₹</label>
              <input type="number" value={mrp} onChange={(e) => setMrp(Number(e.target.value))} className="w-full rounded border border-slate-300 px-2 py-1.5 text-xs" />
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-500">Dealer ₹</label>
              <input type="number" value={dealerPrice} onChange={(e) => setDealerPrice(Number(e.target.value))} className="w-full rounded border border-slate-300 px-2 py-1.5 text-xs" />
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-500">Wholesale ₹</label>
              <input type="number" value={wholesalePrice} onChange={(e) => setWholesalePrice(Number(e.target.value))} className="w-full rounded border border-slate-300 px-2 py-1.5 text-xs" />
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-500">Stock / Bin</label>
              <div className="flex gap-1">
                <input type="number" value={availableStock} onChange={(e) => setAvailableStock(Number(e.target.value))} className="w-1/2 rounded border border-slate-300 px-1.5 py-1.5 text-xs" />
                <input value={warehouseLocation} onChange={(e) => setWarehouseLocation(e.target.value)} className="w-1/2 rounded border border-slate-300 px-1.5 py-1.5 font-mono text-xs" />
              </div>
            </div>
          </div>

          {/* Dynamic Category Spec Fields */}
          {specFields.length > 0 && (
            <div className="rounded-lg border border-sky-200 bg-sky-50/50 p-3 space-y-2">
              <div className="text-xs font-extrabold text-sky-900">
                Dynamic Technical Specifications ({selectedCat?.name})
              </div>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                {specFields.map((f) => (
                  <div key={f.key}>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-0.5">
                      {f.label} {f.unit ? `(${f.unit})` : ""}
                    </label>
                    {f.type === "select" && f.options ? (
                      <select
                        value={specs[f.key] || ""}
                        onChange={(e) => setSpecs((s) => ({ ...s, [f.key]: e.target.value }))}
                        className="w-full rounded border border-slate-300 bg-white px-2 py-1.5 text-xs"
                      >
                        <option value="">Select...</option>
                        {f.options.map((opt) => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </select>
                    ) : (
                      <input
                        value={specs[f.key] || ""}
                        onChange={(e) => setSpecs((s) => ({ ...s, [f.key]: e.target.value }))}
                        className="w-full rounded border border-slate-300 bg-white px-2 py-1.5 text-xs"
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center gap-3">
            <label className="text-xs font-semibold">MOQ:</label>
            <input type="number" min={1} value={moq} onChange={(e) => setMoq(Number(e.target.value))} className="w-20 rounded border border-slate-300 px-2 py-1 text-xs" />
            <button type="submit" className="rounded-lg bg-amber-500 px-5 py-2 text-xs font-extrabold text-slate-950">
              {editingId ? "Update Product Master" : "Save Product Master"}
            </button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-xs border-collapse">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
            <tr>
              <th className="p-3">SKU / MPN</th>
              <th className="p-3">Product Name</th>
              <th className="p-3">Brand / Category</th>
              <th className="p-3">Selling / Dealer</th>
              <th className="p-3">Stock (Bin)</th>
              <th className="p-3">HSN</th>
              <th className="p-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {products.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50">
                <td className="p-3 font-mono">
                  <div className="font-bold text-slate-900">{p.sku}</div>
                  <div className="text-sky-700">{p.mpn}</div>
                </td>
                <td className="p-3 font-medium text-slate-900 max-w-xs truncate">{p.name}</td>
                <td className="p-3">
                  <div className="font-semibold">{p.brand.name}</div>
                  <div className="text-slate-500">{p.category.name}</div>
                </td>
                <td className="p-3 tabular-nums">
                  <div className="font-bold">{formatINR(p.sellingPrice)}</div>
                  <div className="text-slate-500">Dlr: {formatINR(p.dealerPrice)}</div>
                </td>
                <td className="p-3">
                  <span className={`font-bold ${p.availableStock <= 10 ? "text-amber-700" : "text-emerald-700"}`}>
                    {p.availableStock}
                  </span>{" "}
                  <span className="text-slate-400">({p.reservedStock} res)</span>
                  <div className="font-mono text-[10px] text-slate-500">{p.warehouseLocation}</div>
                </td>
                <td className="p-3 font-mono">{p.hsnCode} ({p.gstPercent}%)</td>
                <td className="p-3 text-right whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => startEdit(p)}
                    className="mr-2 text-slate-400 hover:text-sky-700"
                    title="Edit product"
                  >
                    <Pencil className="h-4 w-4 inline" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(p.id, p.sku)}
                    className="text-slate-400 hover:text-rose-600"
                    title="Delete product"
                  >
                    <Trash2 className="h-4 w-4 inline" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
