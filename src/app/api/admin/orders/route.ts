import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin, unauthorizedAdminResponse } from "@/lib/admin-auth";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return unauthorizedAdminResponse();

  const orders = await prisma.order.findMany({
    include: {
      items: true,
      shipmentEvents: { orderBy: { timestamp: "desc" } },
      invoice: true,
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ orders });
}

export async function PATCH(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return unauthorizedAdminResponse();

  const body = (await req.json()) as {
    id: string;
    status: string;
    trackingNumber?: string;
    carrier?: string;
    location?: string;
    description?: string;
  };

  const order = await prisma.$transaction(async (tx) => {
    const existing = await tx.order.findUnique({
      where: { id: body.id },
      include: { items: true },
    });
    if (!existing) throw new Error("Order not found");

    // When moving to SHIPPED/DELIVERED from reserved state, convert reservedStock -> OUT
    if (
      (body.status === "SHIPPED" || body.status === "DELIVERED") &&
      existing.status !== "SHIPPED" &&
      existing.status !== "IN_TRANSIT" &&
      existing.status !== "DELIVERED"
    ) {
      for (const item of existing.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { reservedStock: { decrement: item.quantity } },
        });
        await tx.stockMovement.create({
          data: {
            productId: item.productId,
            type: "OUT",
            quantity: item.quantity,
            referenceType: "ORDER_DISPATCH",
            referenceId: existing.orderNumber,
            notes: `Dispatched under ${existing.orderNumber}`,
          },
        });
      }
    } else if (
      body.status === "CANCELLED" &&
      existing.status !== "CANCELLED" &&
      existing.status !== "SHIPPED" &&
      existing.status !== "IN_TRANSIT" &&
      existing.status !== "DELIVERED"
    ) {
      for (const item of existing.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            reservedStock: { decrement: item.quantity },
            availableStock: { increment: item.quantity },
          },
        });
        await tx.stockMovement.create({
          data: {
            productId: item.productId,
            type: "RELEASE",
            quantity: item.quantity,
            referenceType: "ORDER_CANCELLED",
            referenceId: existing.orderNumber,
            notes: `Released reservation for cancelled ${existing.orderNumber}`,
          },
        });
      }
    }

    await tx.shipmentEvent.create({
      data: {
        orderId: body.id,
        status: body.status,
        location: body.location || "VEYON Fulfillment Hub",
        description: body.description || `Order status updated to ${body.status}`,
      },
    });

    const updated = await tx.order.update({
      where: { id: body.id },
      data: {
        status: body.status,
        trackingNumber: body.trackingNumber || existing.trackingNumber,
        carrier: body.carrier || existing.carrier,
      },
      include: { items: true, shipmentEvents: { orderBy: { timestamp: "desc" } }, invoice: true },
    });

    return updated;
  });

  return NextResponse.json({ order });
}
