import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin, unauthorizedAdminResponse } from "@/lib/admin-auth";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return unauthorizedAdminResponse();

  const suppliers = await prisma.supplier.findMany({
    include: { _count: { select: { products: true, purchaseOrders: true } } },
    orderBy: { name: "asc" },
  });
  return NextResponse.json({ suppliers });
}

export async function POST(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return unauthorizedAdminResponse();

  const body = await req.json();
  const supplier = await prisma.supplier.create({
    data: {
      name: body.name,
      code: body.code || `SUP-${Math.floor(100 + Math.random() * 900)}`,
      contactPerson: body.contactPerson,
      email: body.email,
      phone: body.phone,
      gstin: body.gstin || null,
      address: body.address || "",
      leadTimeDays: Number(body.leadTimeDays ?? 7),
      paymentTerms: body.paymentTerms || "Net 30",
    },
  });
  return NextResponse.json({ supplier }, { status: 201 });
}
