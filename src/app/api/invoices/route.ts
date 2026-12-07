import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const invoices = await prisma.invoice.findMany({
    where: user.role === "ADMIN" ? {} : { userId: user.id },
    include: {
      order: { select: { orderNumber: true, poReference: true, status: true, shippingCost: true } },
    },
    orderBy: { invoiceDate: "desc" },
  });

  return NextResponse.json({ invoices });
}
