import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin, unauthorizedAdminResponse } from "@/lib/admin-auth";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return unauthorizedAdminResponse();

  const brands = await prisma.brand.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { products: true } } },
  });
  return NextResponse.json({ brands });
}

export async function POST(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return unauthorizedAdminResponse();

  const body = await req.json();
  const slug = (body.slug || body.name)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  const brand = await prisma.brand.create({
    data: {
      name: body.name,
      slug,
      logoUrl: `/api/assets/brand/${slug}`,
      description: body.description || `${body.name} industrial automation components`,
      country: body.country || "Global",
      website: body.website || null,
      manufacturerInfo: body.manufacturerInfo || body.name,
      // Never represent as authorized distributor unless explicitly verified
      isAuthorizedDistributor: Boolean(body.isAuthorizedDistributor),
      authorizationNote:
        body.authorizationNote ||
        "Independent industrial supply — OEM authorization status not claimed unless verified.",
      isPopular: Boolean(body.isPopular),
    },
  });
  return NextResponse.json({ brand }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return unauthorizedAdminResponse();

  const body = await req.json();
  if (!body.id) return NextResponse.json({ error: "Brand id required" }, { status: 400 });

  const brand = await prisma.brand.update({
    where: { id: body.id },
    data: {
      isAuthorizedDistributor:
        body.isAuthorizedDistributor !== undefined
          ? Boolean(body.isAuthorizedDistributor)
          : undefined,
      authorizationNote: body.authorizationNote,
      isPopular: body.isPopular !== undefined ? Boolean(body.isPopular) : undefined,
      description: body.description,
    },
  });
  return NextResponse.json({ brand });
}
