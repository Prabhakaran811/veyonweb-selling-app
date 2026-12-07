import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { serializeProduct } from "@/lib/catalog";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const product = await prisma.product.findFirst({
    where: {
      OR: [{ slug }, { sku: slug }, { id: slug }],
    },
    include: {
      brand: true,
      category: { include: { parent: true } },
      warehouse: true,
      supplier: true,
    },
  });

  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  const serialized = serializeProduct(product);

  const [accessories, alternatives] = await Promise.all([
    serialized.parsedCompatibleAccessories.length
      ? prisma.product.findMany({
          where: { sku: { in: serialized.parsedCompatibleAccessories } },
          include: { brand: true, category: true },
        })
      : [],
    serialized.parsedAlternativeProducts.length
      ? prisma.product.findMany({
          where: { sku: { in: serialized.parsedAlternativeProducts } },
          include: { brand: true, category: true },
        })
      : [],
  ]);

  return NextResponse.json({
    product: serialized,
    compatibleAccessories: accessories.map(serializeProduct),
    alternativeProducts: alternatives.map(serializeProduct),
  });
}
