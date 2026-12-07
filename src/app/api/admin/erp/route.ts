import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin, unauthorizedAdminResponse } from "@/lib/admin-auth";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return unauthorizedAdminResponse();

  const [keys, logs] = await Promise.all([
    prisma.erpApiKey.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.erpSyncLog.findMany({ orderBy: { createdAt: "desc" }, take: 30 }),
  ]);

  return NextResponse.json({ keys, logs });
}

export async function POST(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return unauthorizedAdminResponse();

  const { name, scopes } = (await req.json()) as { name?: string; scopes?: string };
  const rawKey = `veyon_erp_${crypto.randomBytes(12).toString("hex")}`;
  const key = await prisma.erpApiKey.create({
    data: {
      name: name || "External ERP Integration",
      keyPrefix: rawKey.slice(0, 14),
      keyValue: rawKey,
      scopes: scopes || "products:read,inventory:write,orders:read,invoices:read",
    },
  });
  return NextResponse.json({ key }, { status: 201 });
}
