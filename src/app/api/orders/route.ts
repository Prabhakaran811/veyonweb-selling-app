import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import {
  calculateGstBreakdown,
  resolveUnitPrice,
  SELLER_GSTIN,
  SELLER_STATE_CODE,
  INDIAN_STATES,
} from "@/lib/pricing";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const orders = await prisma.order.findMany({
    where: { userId: user.id },
    include: {
      items: true,
      shipmentEvents: { orderBy: { timestamp: "desc" } },
      invoice: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ orders });
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    const body = (await req.json()) as {
      customerName?: string;
      customerEmail?: string;
      customerPhone?: string;
      companyName?: string;
      gstin?: string;
      poReference?: string;
      billingAddress?: string;
      shippingAddress?: string;
      shippingState?: string;
      paymentMethod?: string;
      items?: { productId?: string; sku?: string; quantity: number }[];
    };

    if (!body.customerName || !body.customerEmail || !body.customerPhone || !body.shippingAddress) {
      return NextResponse.json(
        { error: "Customer name, email, phone, and shipping address are required" },
        { status: 400 }
      );
    }

    if (!body.items || body.items.length === 0) {
      return NextResponse.json({ error: "Order must contain at least one item" }, { status: 400 });
    }

    const shippingState = body.shippingState || user?.stateCode || SELLER_STATE_CODE;
    const stateLabel =
      INDIAN_STATES.find((s) => s.code === shippingState)?.name || `State (${shippingState})`;

    const createdOrder = await prisma.$transaction(async (tx) => {
      let subtotal = 0;
      let cgstTotal = 0;
      let sgstTotal = 0;
      let igstTotal = 0;

      const hsnMap: Record<
        string,
        { hsnCode: string; taxableValue: number; cgst: number; sgst: number; igst: number; totalTax: number }
      > = {};

      const orderItemsData: {
        productId: string;
        sku: string;
        mpn: string;
        name: string;
        hsnCode: string;
        gstPercent: number;
        quantity: number;
        unitPrice: number;
        taxAmount: number;
        lineTotal: number;
      }[] = [];

      for (const reqItem of body.items!) {
        const qty = Math.max(1, Math.floor(Number(reqItem.quantity) || 0));
        const product = await tx.product.findFirst({
          where: reqItem.productId ? { id: reqItem.productId } : { sku: reqItem.sku },
        });
        if (!product) {
          throw new Error(`Product not found: ${reqItem.productId || reqItem.sku}`);
        }
        if (qty < product.moq) {
          throw new Error(`Minimum order quantity for ${product.sku} is ${product.moq}`);
        }
        if (product.availableStock < qty) {
          throw new Error(
            `Insufficient stock for ${product.sku} (available: ${product.availableStock}, requested: ${qty})`
          );
        }

        const { unitPrice } = resolveUnitPrice({
          sellingPrice: product.sellingPrice,
          dealerPrice: product.dealerPrice,
          wholesalePrice: product.wholesalePrice,
          quantityPricingRaw: product.quantityPricing,
          quantity: qty,
          userRole: user?.role,
        });

        const lineSub = Number((unitPrice * qty).toFixed(2));
        const gst = calculateGstBreakdown({
          lineSubtotal: lineSub,
          gstPercent: product.gstPercent,
          buyerStateCode: shippingState,
        });

        subtotal = Number((subtotal + lineSub).toFixed(2));
        cgstTotal = Number((cgstTotal + gst.cgst).toFixed(2));
        sgstTotal = Number((sgstTotal + gst.sgst).toFixed(2));
        igstTotal = Number((igstTotal + gst.igst).toFixed(2));

        if (!hsnMap[product.hsnCode]) {
          hsnMap[product.hsnCode] = {
            hsnCode: product.hsnCode,
            taxableValue: 0,
            cgst: 0,
            sgst: 0,
            igst: 0,
            totalTax: 0,
          };
        }
        hsnMap[product.hsnCode].taxableValue += lineSub;
        hsnMap[product.hsnCode].cgst += gst.cgst;
        hsnMap[product.hsnCode].sgst += gst.sgst;
        hsnMap[product.hsnCode].igst += gst.igst;
        hsnMap[product.hsnCode].totalTax += gst.totalTax;

        orderItemsData.push({
          productId: product.id,
          sku: product.sku,
          mpn: product.mpn,
          name: product.name,
          hsnCode: product.hsnCode,
          gstPercent: product.gstPercent,
          quantity: qty,
          unitPrice,
          taxAmount: gst.totalTax,
          lineTotal: gst.lineTotal,
        });

        await tx.product.update({
          where: { id: product.id },
          data: {
            availableStock: { decrement: qty },
            reservedStock: { increment: qty },
          },
        });

        await tx.stockMovement.create({
          data: {
            productId: product.id,
            warehouseId: product.warehouseId,
            type: "RESERVE",
            quantity: qty,
            referenceType: "CUSTOMER_ORDER",
            notes: `Reserved for checkout by ${body.customerEmail}`,
          },
        });
      }

      const shippingCost = subtotal >= 15000 ? 0 : 350;
      const grandTotal = Number(
        (subtotal + cgstTotal + sgstTotal + igstTotal + shippingCost).toFixed(2)
      );

      const suffix = Math.floor(1000 + Math.random() * 9000);
      const orderNumber = `VEY-ORD-${new Date().getFullYear()}-${suffix}`;
      const invoiceNumber = `INV-VEY-2627-${suffix}`;
      const pricingTier =
        user?.role === "WHOLESALE"
          ? "WHOLESALE"
          : user?.role === "DEALER" || user?.role === "CUSTOMER_B2B"
          ? "DEALER"
          : "B2C";

      const order = await tx.order.create({
        data: {
          orderNumber,
          userId: user?.id ?? null,
          customerName: body.customerName!.trim(),
          customerEmail: body.customerEmail!.trim().toLowerCase(),
          customerPhone: body.customerPhone!.trim(),
          companyName: body.companyName?.trim() || user?.companyName || null,
          gstin: body.gstin?.trim().toUpperCase() || user?.gstin || null,
          poReference: body.poReference?.trim() || null,
          billingAddress: body.billingAddress?.trim() || body.shippingAddress!.trim(),
          shippingAddress: body.shippingAddress!.trim(),
          shippingState,
          pricingTier,
          subtotal,
          cgstAmount: cgstTotal,
          sgstAmount: sgstTotal,
          igstAmount: igstTotal,
          shippingCost,
          totalAmount: grandTotal,
          status: "CONFIRMED",
          paymentStatus: body.paymentMethod === "Credit Net 30" ? "CREDIT_NET30" : "PAID",
          paymentMethod: body.paymentMethod || "UPI / NEFT",
          trackingNumber: `VEYTRK${suffix}IN`,
          carrier: "VEYON Logistics / BlueDart",
          estimatedDelivery: new Date(Date.now() + 3 * 86400000),
          items: { create: orderItemsData },
          shipmentEvents: {
            create: [
              {
                status: "CONFIRMED",
                location: "VEYON Coimbatore Central Hub",
                description: "Order confirmed & inventory reserved for dispatch.",
              },
            ],
          },
        },
        include: { items: true, shipmentEvents: true },
      });

      const invoice = await tx.invoice.create({
        data: {
          invoiceNumber,
          orderId: order.id,
          userId: user?.id ?? null,
          sellerGstin: SELLER_GSTIN,
          buyerGstin: order.gstin,
          buyerName: order.companyName || order.customerName,
          buyerAddress: order.billingAddress,
          placeOfSupply: stateLabel,
          subtotal,
          cgstTotal,
          sgstTotal,
          igstTotal,
          grandTotal,
          hsnSummary: JSON.stringify(Object.values(hsnMap)),
          status: order.paymentStatus === "PAID" ? "PAID" : "ISSUED",
        },
      });

      return { order, invoice };
    });

    return NextResponse.json(createdOrder, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Order placement failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
