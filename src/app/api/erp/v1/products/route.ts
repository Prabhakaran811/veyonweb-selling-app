import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { authenticateErpRequest, logErpCall } from "@/lib/admin-auth";

export async function GET(req: NextRequest) {
  const key = await authenticateErpRequest(req);
  if (!key) {
    return NextResponse.json({ error: "Invalid or missing x-api-key" }, { status: 401 });
  }

  const products = await prisma.product.findMany({
    select: {
      id: true,
      sku: true,
      mpn: true,
      name: true,
      hsnCode: true,
      gstPercent: true,
      purchasePrice: true,
      sellingPrice: true,
      dealerPrice: true,
      wholesalePrice: true,
      availableStock: true,
      reservedStock: true,
      warehouseLocation: true,
      lifecycleStatus: true,
      updatedAt: true,
      brand: { select: { name: true, slug: true } },
      category: { select: { name: true, slug: true } },
    },
    orderBy: { sku: "asc" },
  });

  await logErpCall({
    direction: "OUTBOUND",
    endpoint: "/api/erp/v1/products",
    method: "GET",
    statusCode: 200,
    payloadSummary: `Exported ${products.length} product master records (${key.name})`,
  });

  return NextResponse.json({ count: products.length, products });
}
