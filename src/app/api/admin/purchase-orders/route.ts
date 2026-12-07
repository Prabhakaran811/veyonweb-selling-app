import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin, unauthorizedAdminResponse } from "@/lib/admin-auth";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return unauthorizedAdminResponse();

  const purchaseOrders = await prisma.purchaseOrder.findMany({
    include: {
      supplier: true,
      items: { include: { product: { select: { sku: true, mpn: true, name: true } } } },
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ purchaseOrders });
}

export async function POST(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return unauthorizedAdminResponse();

  const body = (await req.json()) as {
    supplierId: string;
    expectedDate?: string;
    notes?: string;
    items: { productId: string; quantity: number; unitCost: number }[];
  };

  if (!body.supplierId || !body.items?.length) {
    return NextResponse.json({ error: "supplierId and items required" }, { status: 400 });
  }

  const totalAmount = body.items.reduce(
    (sum, i) => sum + Number(i.quantity) * Number(i.unitCost),
    0
  );
  const poNumber = `PO-VEY-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`;

  const po = await prisma.purchaseOrder.create({
    data: {
      poNumber,
      supplierId: body.supplierId,
      status: "ORDERED",
      expectedDate: body.expectedDate ? new Date(body.expectedDate) : null,
      totalAmount,
      notes: body.notes || null,
      items: {
        create: body.items.map((i) => ({
          productId: i.productId,
          quantity: Number(i.quantity),
          unitCost: Number(i.unitCost),
        })),
      },
    },
    include: { supplier: true, items: true },
  });
  return NextResponse.json({ purchaseOrder: po }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return unauthorizedAdminResponse();

  const { id, status } = (await req.json()) as { id: string; status: string };
  const existing = await prisma.purchaseOrder.findUnique({
    where: { id },
    include: { items: true },
  });
  if (!existing) return NextResponse.json({ error: "PO not found" }, { status: 404 });

  const updated = await prisma.$transaction(async (tx) => {
    if (status === "RECEIVED" && existing.status !== "RECEIVED") {
      for (const item of existing.items) {
        const toReceive = item.quantity - item.receivedQty;
        if (toReceive > 0) {
          await tx.product.update({
            where: { id: item.productId },
            data: { availableStock: { increment: toReceive }, isReadyStock: true },
          });
          await tx.purchaseOrderItem.update({
            where: { id: item.id },
            data: { receivedQty: item.quantity },
          });
          await tx.stockMovement.create({
            data: {
              productId: item.productId,
              type: "IN",
              quantity: toReceive,
              referenceType: "PURCHASE_ORDER",
              referenceId: existing.poNumber,
              notes: `GRN received against ${existing.poNumber}`,
            },
          });
        }
      }
    }

    return tx.purchaseOrder.update({
      where: { id },
      data: { status },
      include: { supplier: true, items: { include: { product: true } } },
    });
  });

  return NextResponse.json({ purchaseOrder: updated });
}
