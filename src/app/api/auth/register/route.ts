import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { SESSION_COOKIE, hashPassword, signSessionToken } from "@/lib/auth";
import { SELLER_STATE_CODE } from "@/lib/pricing";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      email?: string;
      password?: string;
      name?: string;
      phone?: string;
      accountType?: "B2C" | "B2B";
      companyName?: string;
      gstin?: string;
      stateCode?: string;
      billingAddress?: string;
    };

    if (!body.email || !body.password || !body.name) {
      return NextResponse.json({ error: "Name, email, and password are required" }, { status: 400 });
    }

    const email = body.email.trim().toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: "Account with this email already exists" }, { status: 409 });
    }

    const role = body.accountType === "B2B" ? "CUSTOMER_B2B" : "CUSTOMER_B2C";
    const passwordHash = await hashPassword(body.password);

    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        name: body.name.trim(),
        phone: body.phone?.trim() || null,
        role,
        companyName: body.companyName?.trim() || null,
        gstin: body.gstin?.trim().toUpperCase() || null,
        stateCode: body.stateCode || SELLER_STATE_CODE,
        billingAddress: body.billingAddress?.trim() || null,
        shippingAddress: body.billingAddress?.trim() || null,
      },
    });

    const token = signSessionToken({ userId: user.id, email: user.email, role: user.role });
    const res = NextResponse.json(
      {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          companyName: user.companyName,
          gstin: user.gstin,
          stateCode: user.stateCode,
        },
      },
      { status: 201 }
    );
    res.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json({ error: "Registration failed" }, { status: 500 });
  }
}
