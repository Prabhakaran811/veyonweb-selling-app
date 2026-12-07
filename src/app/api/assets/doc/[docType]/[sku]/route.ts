import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { safeJsonParse, formatINR } from "@/lib/pricing";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ docType: string; sku: string }> }
) {
  const { docType, sku } = await context.params;
  const product = await prisma.product.findUnique({
    where: { sku },
    include: { brand: true, category: true },
  });

  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  const specs = safeJsonParse<Record<string, string>>(product.specs, {});
  const specRows = Object.entries(specs)
    .map(
      ([k, v]) =>
        `<tr><td style="padding:8px;border:1px solid #cbd5e1;font-weight:600;background:#f8fafc;">${k}</td><td style="padding:8px;border:1px solid #cbd5e1;">${v}</td></tr>`
    )
    .join("");

  const label =
    docType === "manual"
      ? "USER & INSTALLATION MANUAL"
      : docType === "cad"
      ? "2D / 3D CAD DIMENSIONAL SPECIFICATION"
      : "TECHNICAL DATASHEET";

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${product.mpn} - ${label} | VEYON Industrial Store</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; color: #0f172a; max-width: 820px; margin: 32px auto; padding: 0 20px; }
    .header { background: #0f172a; color: #fff; padding: 20px 24px; border-radius: 8px; display: flex; justify-content: space-between; align-items: center; }
    .badge { background: #f59e0b; color: #0f172a; font-weight: 700; font-size: 12px; padding: 4px 10px; border-radius: 4px; }
    table { width: 100%; border-collapse: collapse; margin-top: 16px; font-size: 14px; }
    .print-btn { margin: 16px 0; padding: 8px 16px; background: #0284c7; color: #fff; border: none; border-radius: 6px; cursor: pointer; font-weight: 600; }
    @media print { .print-btn { display: none; } }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div style="font-size:12px;color:#94a3b8;">VEYON AUTOMATION — ENGINEERING DOCUMENTATION</div>
      <h1 style="margin:6px 0 0;font-size:20px;">${product.name}</h1>
    </div>
    <span class="badge">${label}</span>
  </div>
  <button class="print-btn" onclick="window.print()">Print / Save as PDF</button>
  <table>
    <tr><td style="padding:8px;border:1px solid #cbd5e1;font-weight:600;background:#f8fafc;">Manufacturer</td><td style="padding:8px;border:1px solid #cbd5e1;">${product.brand.name}</td></tr>
    <tr><td style="padding:8px;border:1px solid #cbd5e1;font-weight:600;background:#f8fafc;">Manufacturer Part Number (MPN)</td><td style="padding:8px;border:1px solid #cbd5e1;font-family:monospace;">${product.mpn}</td></tr>
    <tr><td style="padding:8px;border:1px solid #cbd5e1;font-weight:600;background:#f8fafc;">VEYON Internal SKU</td><td style="padding:8px;border:1px solid #cbd5e1;font-family:monospace;">${product.sku}</td></tr>
    <tr><td style="padding:8px;border:1px solid #cbd5e1;font-weight:600;background:#f8fafc;">Category</td><td style="padding:8px;border:1px solid #cbd5e1;">${product.category.name}</td></tr>
    <tr><td style="padding:8px;border:1px solid #cbd5e1;font-weight:600;background:#f8fafc;">HSN Code / GST</td><td style="padding:8px;border:1px solid #cbd5e1;">${product.hsnCode} (${product.gstPercent}% GST)</td></tr>
    <tr><td style="padding:8px;border:1px solid #cbd5e1;font-weight:600;background:#f8fafc;">Dimensions & Weight</td><td style="padding:8px;border:1px solid #cbd5e1;">${product.dimensions} • ${product.weightKg} kg</td></tr>
    <tr><td style="padding:8px;border:1px solid #cbd5e1;font-weight:600;background:#f8fafc;">Country of Origin / Warranty</td><td style="padding:8px;border:1px solid #cbd5e1;">${product.countryOfOrigin} • ${product.warrantyPeriod}</td></tr>
    <tr><td style="padding:8px;border:1px solid #cbd5e1;font-weight:600;background:#f8fafc;">Reference List Price</td><td style="padding:8px;border:1px solid #cbd5e1;">${formatINR(product.sellingPrice)} (excl. GST)</td></tr>
  </table>
  <h2 style="margin-top:24px;font-size:16px;">Technical Specifications</h2>
  <table>${specRows}</table>
  <p style="margin-top:24px;font-size:12px;color:#475569;">${product.description}</p>
  <p style="margin-top:16px;font-size:11px;color:#64748b;">Notice: ${product.brand.authorizationNote || "Supplied by VEYON AUTOMATION."}</p>
</body>
</html>`;

  return new NextResponse(html, {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
