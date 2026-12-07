import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin, unauthorizedAdminResponse } from "@/lib/admin-auth";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return unauthorizedAdminResponse();

  const categories = await prisma.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: { parent: true, _count: { select: { products: true } } },
  });
  return NextResponse.json({ categories });
}

export async function POST(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return unauthorizedAdminResponse();

  const body = await req.json();
  const slug = (body.slug || body.name)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  const category = await prisma.category.create({
    data: {
      name: body.name,
      slug,
      description: body.description || null,
      parentId: body.parentId || null,
      specTemplate:
        typeof body.specTemplate === "string"
          ? body.specTemplate
          : JSON.stringify(body.specTemplate || []),
      isFeatured: Boolean(body.isFeatured),
      sortOrder: Number(body.sortOrder ?? 99),
    },
  });
  return NextResponse.json({ category }, { status: 201 });
}
