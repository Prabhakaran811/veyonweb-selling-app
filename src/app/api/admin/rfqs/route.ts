import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin, unauthorizedAdminResponse } from "@/lib/admin-auth";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return unauthorizedAdminResponse();

  const rfqs = await prisma.quotationRequest.findMany({
    include: { items: { include: { product: true } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ rfqs });
}

export async function PATCH(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return unauthorizedAdminResponse();

  const body = (await req.json()) as {
    id: string;
    status: string;
    items?: { id: string; quotedUnitPrice?: number; leadTimeDays?: number }[];
  };

  let totalQuoted = 0;
  if (body.items?.length) {
    for (const item of body.items) {
      const updatedItem = await prisma.quotationItem.update({
        where: { id: item.id },
        data: {
          quotedUnitPrice: item.quotedUnitPrice !== undefined ? Number(item.quotedUnitPrice) : undefined,
          leadTimeDays: item.leadTimeDays !== undefined ? Number(item.leadTimeDays) : undefined,
        },
      });
      totalQuoted += (updatedItem.quotedUnitPrice || 0) * updatedItem.quantity;
    }
  }

  const rfq = await prisma.quotationRequest.update({
    where: { id: body.id },
    data: {
      status: body.status,
      ...(body.items?.length ? { totalQuotedAmount: Number(totalQuoted.toFixed(2)) } : {}),
    },
    include: { items: { include: { product: true } } },
  });

  return NextResponse.json({ rfq });
}
