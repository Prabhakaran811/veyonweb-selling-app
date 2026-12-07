import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "./auth";
import { prisma } from "./prisma";

export async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user || (user.role !== "ADMIN" && user.role !== "WAREHOUSE")) {
    return null;
  }
  return user;
}

export function unauthorizedAdminResponse() {
  return NextResponse.json({ error: "Admin or Warehouse authorization required" }, { status: 403 });
}

export async function authenticateErpRequest(req: NextRequest) {
  const apiKey = req.headers.get("x-api-key") || req.nextUrl.searchParams.get("apiKey");
  if (!apiKey) return null;

  const keyRecord = await prisma.erpApiKey.findFirst({
    where: { keyValue: apiKey, isActive: true },
  });
  if (!keyRecord) return null;

  await prisma.erpApiKey.update({
    where: { id: keyRecord.id },
    data: { lastUsedAt: new Date() },
  });

  return keyRecord;
}

export async function logErpCall(params: {
  direction: "INBOUND" | "OUTBOUND";
  endpoint: string;
  method: string;
  statusCode: number;
  payloadSummary: string;
}) {
  try {
    await prisma.erpSyncLog.create({ data: params });
  } catch (err) {
    console.error("Failed to log ERP sync:", err);
  }
}
