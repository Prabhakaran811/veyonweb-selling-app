import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const rfqs = await prisma.quotationRequest.findMany({
    where: user.role === "ADMIN" ? {} : { userId: user.id },
    include: {
      items: {
        include: { product: { include: { brand: true } } },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ rfqs });
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    const body = (await req.json()) as {
      contactName?: string;
      contactEmail?: string;
      contactPhone?: string;
      companyName?: string;
      gstin?: string;
      source?: "RFQ_FORM" | "BOM_UPLOAD" | "BULK_ENQUIRY";
      notes?: string;
      bomFilename?: string;
      items?: { mpn: string; quantity: number; description?: string; targetPrice?: number }[];
    };

    if (!body.contactName || !body.contactEmail || !body.contactPhone) {
      return NextResponse.json(
        { error: "Contact name, email, and phone are required" },
        { status: 400 }
      );
    }
    if (!body.items || body.items.length === 0) {
      return NextResponse.json({ error: "At least one part line item is required" }, { status: 400 });
    }

    const matchedItems: {
      productId: string | null;
      requestedMpn: string;
      requestedSku: string | null;
      description: string;
      quantity: number;
      targetPrice: number | null;
      quotedUnitPrice: number | null;
      leadTimeDays: number | null;
      matchedStatus: string;
    }[] = [];

    for (const item of body.items) {
      const term = (item.mpn || "").trim();
      const qty = Math.max(1, Math.floor(Number(item.quantity) || 1));
      if (!term) continue;

      const product = await prisma.product.findFirst({
        where: {
          OR: [
            { mpn: { equals: term } },
            { sku: { equals: term } },
            { mpn: { contains: term } },
            { sku: { contains: term } },
          ],
        },
      });

      matchedItems.push({
        productId: product?.id ?? null,
        requestedMpn: term,
        requestedSku: product?.sku ?? null,
        description: item.description || product?.name || "Custom / Non-catalog industrial item",
        quantity: qty,
        targetPrice: item.targetPrice ? Number(item.targetPrice) : null,
        quotedUnitPrice: product ? product.dealerPrice : null,
        leadTimeDays: product ? product.leadTimeDays : null,
        matchedStatus: product ? "MATCHED" : "UNMATCHED",
      });
    }

    const rfqNumber = `RFQ-VEY-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`;

    const rfq = await prisma.quotationRequest.create({
      data: {
        rfqNumber,
        userId: user?.id ?? null,
        contactName: body.contactName.trim(),
        contactEmail: body.contactEmail.trim().toLowerCase(),
        contactPhone: body.contactPhone.trim(),
        companyName: body.companyName?.trim() || user?.companyName || null,
        gstin: body.gstin?.trim().toUpperCase() || user?.gstin || null,
        source: body.source || "RFQ_FORM",
        status: "SUBMITTED",
        notes: body.notes?.trim() || null,
        bomFilename: body.bomFilename || null,
        validUntil: new Date(Date.now() + 15 * 86400000),
        items: { create: matchedItems },
      },
      include: {
        items: { include: { product: { include: { brand: true } } } },
      },
    });

    return NextResponse.json({ rfq }, { status: 201 });
  } catch (err) {
    console.error("RFQ error:", err);
    return NextResponse.json({ error: "Failed to submit RFQ" }, { status: 500 });
  }
}
