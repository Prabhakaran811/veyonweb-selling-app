import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const orderNumber = req.nextUrl.searchParams.get("orderNumber")?.trim();
  if (!orderNumber) {
    return NextResponse.json({ error: "orderNumber query parameter is required" }, { status: 400 });
  }

  const order = await prisma.order.findFirst({
    where: {
      OR: [{ orderNumber }, { trackingNumber: orderNumber }],
    },
    include: {
      items: true,
      shipmentEvents: { orderBy: { timestamp: "desc" } },
      invoice: { select: { id: true, invoiceNumber: true, grandTotal: true, status: true } },
    },
  });

  if (!order) {
    return NextResponse.json({ error: "Order or AWB tracking number not found" }, { status: 404 });
  }

  return NextResponse.json({ order });
}
