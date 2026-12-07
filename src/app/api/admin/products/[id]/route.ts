import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin, unauthorizedAdminResponse } from "@/lib/admin-auth";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin();
  if (!admin) return unauthorizedAdminResponse();

  const { id } = await context.params;
  try {
    const body = await req.json();
    const updateData: Record<string, unknown> = {};
    const scalarFields = [
      "name",
      "sku",
      "mpn",
      "brandId",
      "categoryId",
      "description",
      "hsnCode",
      "warehouseLocation",
      "warehouseId",
      "supplierId",
      "warrantyPeriod",
      "countryOfOrigin",
      "dimensions",
      "lifecycleStatus",
      "offerBadge",
    ];
    for (const f of scalarFields) {
      if (body[f] !== undefined) updateData[f] = body[f];
    }
    const numberFields = [
      "gstPercent",
      "purchasePrice",
      "sellingPrice",
      "mrp",
      "dealerPrice",
      "wholesalePrice",
      "moq",
      "availableStock",
      "reservedStock",
      "leadTimeDays",
      "weightKg",
    ];
    for (const f of numberFields) {
      if (body[f] !== undefined) updateData[f] = Number(body[f]);
    }
    const boolFields = [
      "isFeatured",
      "isNewArrival",
      "isBestSeller",
      "isSpecialOffer",
      "isReadyStock",
    ];
    for (const f of boolFields) {
      if (body[f] !== undefined) updateData[f] = Boolean(body[f]);
    }
    if (body.specs !== undefined) {
      updateData.specs =
        typeof body.specs === "string" ? body.specs : JSON.stringify(body.specs);
    }
    if (body.quantityPricing !== undefined) {
      updateData.quantityPricing =
        typeof body.quantityPricing === "string"
          ? body.quantityPricing
          : JSON.stringify(body.quantityPricing);
    }

    const product = await prisma.product.update({
      where: { id },
      data: updateData,
      include: { brand: true, category: true },
    });
    return NextResponse.json({ product });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to update product";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin();
  if (!admin) return unauthorizedAdminResponse();

  const { id } = await context.params;
  try {
    await prisma.product.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Cannot delete product referenced by existing orders, quotes, or purchase orders." },
      { status: 400 }
    );
  }
}
