import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await getCurrentUser();
  return NextResponse.json({ user });
}

export async function PATCH(req: NextRequest) {
  const current = await getCurrentUser();
  if (!current) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      name?: string;
      email?: string;
      phone?: string;
      companyName?: string;
      gstin?: string;
      stateCode?: string;
      billingAddress?: string;
      shippingAddress?: string;
    };

    const nextEmail = body.email?.trim().toLowerCase();
    if (nextEmail && nextEmail !== current.email) {
      const existing = await prisma.user.findUnique({ where: { email: nextEmail } });
      if (existing) {
        return NextResponse.json({ error: "Email is already in use by another account" }, { status: 409 });
      }
    }

    const updated = await prisma.user.update({
      where: { id: current.id },
      data: {
        name: body.name !== undefined ? body.name.trim() || current.name : undefined,
        email: nextEmail || undefined,
        phone: body.phone !== undefined ? body.phone.trim() || null : undefined,
        companyName: body.companyName !== undefined ? body.companyName.trim() || null : undefined,
        gstin: body.gstin !== undefined ? body.gstin.trim().toUpperCase() || null : undefined,
        stateCode: body.stateCode !== undefined ? body.stateCode : undefined,
        billingAddress: body.billingAddress !== undefined ? body.billingAddress.trim() || null : undefined,
        shippingAddress: body.shippingAddress !== undefined ? body.shippingAddress.trim() || null : undefined,
      },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        role: true,
        companyName: true,
        gstin: true,
        billingAddress: true,
        shippingAddress: true,
        stateCode: true,
        creditLimit: true,
        isVerifiedB2b: true,
      },
    });

    return NextResponse.json({ user: updated });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to update profile";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
