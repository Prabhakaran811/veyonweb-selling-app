import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin, unauthorizedAdminResponse } from "@/lib/admin-auth";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return unauthorizedAdminResponse();

  const [
    totalProducts,
    lowStockProducts,
    totalOrders,
    revenueAgg,
    pendingRfqs,
    openPos,
    recentOrders,
    recentRfqs,
    erpLogs,
  ] = await Promise.all([
    prisma.product.count(),
    prisma.product.findMany({
      where: { availableStock: { lte: 10 } },
      include: { brand: true, warehouse: true },
      orderBy: { availableStock: "asc" },
      take: 8,
    }),
    prisma.order.count(),
    prisma.order.aggregate({ _sum: { totalAmount: true, cgstAmount: true, sgstAmount: true, igstAmount: true } }),
    prisma.quotationRequest.count({ where: { status: { in: ["SUBMITTED", "REVIEWING"] } } }),
    prisma.purchaseOrder.count({ where: { status: { in: ["ORDERED", "PARTIAL"] } } }),
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 6,
      include: { invoice: { select: { invoiceNumber: true } } },
    }),
    prisma.quotationRequest.findMany({
      orderBy: { createdAt: "desc" },
      take: 6,
      include: { _count: { select: { items: true } } },
    }),
    prisma.erpSyncLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
  ]);

  return NextResponse.json({
    kpis: {
      totalProducts,
      lowStockCount: lowStockProducts.length,
      totalOrders,
      totalRevenue: revenueAgg._sum.totalAmount || 0,
      totalGstCollected:
        (revenueAgg._sum.cgstAmount || 0) +
        (revenueAgg._sum.sgstAmount || 0) +
        (revenueAgg._sum.igstAmount || 0),
      pendingRfqs,
      openPos,
    },
    lowStockProducts,
    recentOrders,
    recentRfqs,
    erpLogs,
  });
}
