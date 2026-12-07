import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { authenticateErpRequest, logErpCall } from "@/lib/admin-auth";

export async function GET(req: NextRequest) {
  const key = await authenticateErpRequest(req);
  if (!key) {
    return NextResponse.json({ error: "Invalid or missing x-api-key" }, { status: 401 });
  }

  const inventory = await prisma.product.findMany({
    select: {
      sku: true,
      mpn: true,
      availableStock: true,
      reservedStock: true,
      reorderPoint: true,
      warehouseLocation: true,
      warehouse: { select: { code: true, name: true } },
      updatedAt: true,
    },
    orderBy: { sku: "asc" },
  });

  await logErpCall({
    direction: "OUTBOUND",
    endpoint: "/api/erp/v1/inventory",
    method: "GET",
    statusCode: 200,
    payloadSummary: `Read ${inventory.length} SKU stock levels (${key.name})`,
  });

  return NextResponse.json({ count: inventory.length, inventory });
}

export async function POST(req: NextRequest) {
  const key = await authenticateErpRequest(req);
  if (!key) {
    return NextResponse.json({ error: "Invalid or missing x-api-key" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      updates?: {
        sku: string;
        availableStock?: number;
        sellingPrice?: number;
        purchasePrice?: number;
        warehouseLocation?: string;
      }[];
    };

    if (!body.updates || !Array.isArray(body.updates)) {
      return NextResponse.json({ error: "updates array is required" }, { status: 400 });
    }

    const updatedSkus: string[] = [];
    const notFound: string[] = [];

    for (const u of body.updates) {
      const existing = await prisma.product.findUnique({ where: { sku: u.sku } });
      if (!existing) {
        notFound.push(u.sku);
        continue;
      }

      await prisma.product.update({
        where: { id: existing.id },
        data: {
          availableStock: u.availableStock !== undefined ? Number(u.availableStock) : undefined,
          isReadyStock:
            u.availableStock !== undefined ? Number(u.availableStock) > 0 : undefined,
          sellingPrice: u.sellingPrice !== undefined ? Number(u.sellingPrice) : undefined,
          purchasePrice: u.purchasePrice !== undefined ? Number(u.purchasePrice) : undefined,
          warehouseLocation: u.warehouseLocation || undefined,
        },
      });

      if (u.availableStock !== undefined) {
        await prisma.stockMovement.create({
          data: {
            productId: existing.id,
            type: "ADJUST",
            quantity: Number(u.availableStock),
            referenceType: "ERP_SYNC",
            referenceId: key.name,
            notes: `ERP inventory sync set stock to ${u.availableStock}`,
          },
        });
      }
      updatedSkus.push(u.sku);
    }

    await logErpCall({
      direction: "INBOUND",
      endpoint: "/api/erp/v1/inventory",
      method: "POST",
      statusCode: 200,
      payloadSummary: `Synced ${updatedSkus.length} SKUs (${notFound.length} not found) via ${key.name}`,
    });

    return NextResponse.json({ updatedSkus, notFound });
  } catch (err) {
    const message = err instanceof Error ? err.message : "ERP inventory sync failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
