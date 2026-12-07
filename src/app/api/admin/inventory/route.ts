import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin, unauthorizedAdminResponse } from "@/lib/admin-auth";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return unauthorizedAdminResponse();

  const [products, warehouses, movements] = await Promise.all([
    prisma.product.findMany({
      include: { brand: true, warehouse: true },
      orderBy: { availableStock: "asc" },
    }),
    prisma.warehouse.findMany({ orderBy: { code: "asc" } }),
    prisma.stockMovement.findMany({
      include: { product: { select: { sku: true, name: true } }, warehouse: true },
      orderBy: { createdAt: "desc" },
      take: 30,
    }),
  ]);

  return NextResponse.json({ products, warehouses, movements });
}

export async function POST(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return unauthorizedAdminResponse();

  const body = (await req.json()) as {
    productId: string;
    type: "IN" | "OUT" | "ADJUST";
    quantity: number;
    warehouseLocation?: string;
    notes?: string;
  };

  const qty = Math.floor(Number(body.quantity));
  if (!body.productId || !qty) {
    return NextResponse.json({ error: "productId and non-zero quantity required" }, { status: 400 });
  }

  const product = await prisma.product.findUnique({ where: { id: body.productId } });
  if (!product) return NextResponse.json({ error: "Product not found" }, { status: 404 });

  const newStock =
    body.type === "IN"
      ? product.availableStock + Math.abs(qty)
      : body.type === "OUT"
      ? Math.max(0, product.availableStock - Math.abs(qty))
      : Math.max(0, qty);

  const updated = await prisma.$transaction(async (tx) => {
    const p = await tx.product.update({
      where: { id: product.id },
      data: {
        availableStock: newStock,
        isReadyStock: newStock > 0,
        warehouseLocation: body.warehouseLocation || product.warehouseLocation,
      },
    });
    await tx.stockMovement.create({
      data: {
        productId: product.id,
        warehouseId: product.warehouseId,
        type: body.type,
        quantity: qty,
        referenceType: "ADMIN_ADJUSTMENT",
        referenceId: admin.email,
        notes: body.notes || `Stock updated to ${newStock}`,
      },
    });
    return p;
  });

  return NextResponse.json({ product: updated });
}
