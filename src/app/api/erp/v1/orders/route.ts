import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { authenticateErpRequest, logErpCall } from "@/lib/admin-auth";

export async function GET(req: NextRequest) {
  const key = await authenticateErpRequest(req);
  if (!key) {
    return NextResponse.json({ error: "Invalid or missing x-api-key" }, { status: 401 });
  }

  const orders = await prisma.order.findMany({
    include: { items: true, invoice: true },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  await logErpCall({
    direction: "OUTBOUND",
    endpoint: "/api/erp/v1/orders",
    method: "GET",
    statusCode: 200,
    payloadSummary: `Exported ${orders.length} sales orders (${key.name})`,
  });

  return NextResponse.json({ count: orders.length, orders });
}
