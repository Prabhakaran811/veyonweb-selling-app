import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { authenticateErpRequest, logErpCall } from "@/lib/admin-auth";
import { safeJsonParse } from "@/lib/pricing";

export async function GET(req: NextRequest) {
  const key = await authenticateErpRequest(req);
  if (!key) {
    return NextResponse.json({ error: "Invalid or missing x-api-key" }, { status: 401 });
  }

  const invoices = await prisma.invoice.findMany({
    include: {
      order: { select: { orderNumber: true, poReference: true, pricingTier: true } },
    },
    orderBy: { invoiceDate: "desc" },
    take: 100,
  });

  await logErpCall({
    direction: "OUTBOUND",
    endpoint: "/api/erp/v1/invoices",
    method: "GET",
    statusCode: 200,
    payloadSummary: `Exported ${invoices.length} GST tax invoices (${key.name})`,
  });

  return NextResponse.json({
    count: invoices.length,
    invoices: invoices.map((inv) => ({
      ...inv,
      hsnSummary: safeJsonParse(inv.hsnSummary, []),
    })),
  });
}
