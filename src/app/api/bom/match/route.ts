import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const { lines } = (await req.json()) as {
      lines?: { mpn: string; quantity: number; description?: string }[];
    };

    if (!lines || !Array.isArray(lines)) {
      return NextResponse.json({ error: "lines array is required" }, { status: 400 });
    }

    const results = await Promise.all(
      lines.slice(0, 100).map(async (line) => {
        const term = (line.mpn || "").trim();
        const qty = Math.max(1, Math.floor(Number(line.quantity) || 1));
        if (!term) return null;

        const product = await prisma.product.findFirst({
          where: {
            OR: [
              { mpn: { equals: term } },
              { sku: { equals: term } },
              { mpn: { contains: term } },
              { sku: { contains: term } },
            ],
          },
          include: { brand: true, category: true },
        });

        return {
          requestedMpn: term,
          quantity: qty,
          requestedDescription: line.description || "",
          matched: Boolean(product),
          product: product
            ? {
                id: product.id,
                sku: product.sku,
                mpn: product.mpn,
                slug: product.slug,
                name: product.name,
                brandName: product.brand.name,
                categoryName: product.category.name,
                hsnCode: product.hsnCode,
                gstPercent: product.gstPercent,
                moq: product.moq,
                availableStock: product.availableStock,
                sellingPrice: product.sellingPrice,
                dealerPrice: product.dealerPrice,
                wholesalePrice: product.wholesalePrice,
                quantityPricing: product.quantityPricing,
                leadTimeDays: product.leadTimeDays,
              }
            : null,
        };
      })
    );

    return NextResponse.json({ results: results.filter(Boolean) });
  } catch (err) {
    console.error("BOM match error:", err);
    return NextResponse.json({ error: "BOM matching failed" }, { status: 500 });
  }
}
