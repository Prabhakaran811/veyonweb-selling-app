import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin, unauthorizedAdminResponse } from "@/lib/admin-auth";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return unauthorizedAdminResponse();

  const products = await prisma.product.findMany({
    include: { brand: true, category: true, warehouse: true, supplier: true },
    orderBy: { updatedAt: "desc" },
  });
  return NextResponse.json({ products });
}

export async function POST(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return unauthorizedAdminResponse();

  try {
    const body = await req.json();
    const slugBase = (body.name || body.sku || "product")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    const slug = `${slugBase}-${Date.now().toString().slice(-4)}`;

    const product = await prisma.product.create({
      data: {
        name: body.name,
        slug,
        sku: body.sku,
        mpn: body.mpn,
        brandId: body.brandId,
        categoryId: body.categoryId,
        description: body.description || "",
        specs: typeof body.specs === "string" ? body.specs : JSON.stringify(body.specs || {}),
        images: JSON.stringify([`/api/assets/product/${body.sku}`]),
        datasheetUrl: `/api/assets/doc/datasheet/${body.sku}`,
        manualUrl: `/api/assets/doc/manual/${body.sku}`,
        cadUrl: `/api/assets/doc/cad/${body.sku}`,
        hsnCode: body.hsnCode || "85371000",
        gstPercent: Number(body.gstPercent ?? 18),
        purchasePrice: Number(body.purchasePrice ?? 0),
        sellingPrice: Number(body.sellingPrice ?? 0),
        mrp: Number(body.mrp ?? body.sellingPrice ?? 0),
        dealerPrice: Number(body.dealerPrice ?? body.sellingPrice ?? 0),
        wholesalePrice: Number(body.wholesalePrice ?? body.sellingPrice ?? 0),
        quantityPricing:
          typeof body.quantityPricing === "string"
            ? body.quantityPricing
            : JSON.stringify(body.quantityPricing || []),
        moq: Number(body.moq ?? 1),
        availableStock: Number(body.availableStock ?? 0),
        reservedStock: Number(body.reservedStock ?? 0),
        warehouseLocation: body.warehouseLocation || "A-01-01",
        warehouseId: body.warehouseId || null,
        supplierId: body.supplierId || null,
        warrantyPeriod: body.warrantyPeriod || "12 Months",
        leadTimeDays: Number(body.leadTimeDays ?? 2),
        countryOfOrigin: body.countryOfOrigin || "India",
        dimensions: body.dimensions || "100 x 80 x 60 mm",
        weightKg: Number(body.weightKg ?? 0.5),
        lifecycleStatus: body.lifecycleStatus || "ACTIVE",
        isFeatured: Boolean(body.isFeatured),
        isNewArrival: Boolean(body.isNewArrival),
        isBestSeller: Boolean(body.isBestSeller),
        isSpecialOffer: Boolean(body.isSpecialOffer),
        offerBadge: body.offerBadge || null,
        isReadyStock: Number(body.availableStock ?? 0) > 0,
      },
      include: { brand: true, category: true },
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to create product";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
