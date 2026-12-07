import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth";
import { requireAdmin, unauthorizedAdminResponse } from "@/lib/admin-auth";
import { SELLER_STATE_CODE } from "@/lib/pricing";

const ALLOWED_ROLES = [
  "ADMIN",
  "WAREHOUSE",
  "CUSTOMER_B2C",
  "CUSTOMER_B2B",
  "DEALER",
  "WHOLESALE",
];

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return unauthorizedAdminResponse();

  const users = await prisma.user.findMany({
    select: {
      id: true,
      email: true,
      name: true,
      phone: true,
      role: true,
      companyName: true,
      gstin: true,
      stateCode: true,
      creditLimit: true,
      isVerifiedB2b: true,
      createdAt: true,
      _count: { select: { orders: true, quotations: true } },
    },
    orderBy: [{ role: "asc" }, { createdAt: "desc" }],
  });

  return NextResponse.json({ users });
}

export async function POST(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin || admin.role !== "ADMIN") {
    return NextResponse.json({ error: "Only ADMIN accounts can create user credentials" }, { status: 403 });
  }

  try {
    const body = (await req.json()) as {
      name?: string;
      email?: string;
      password?: string;
      role?: string;
      phone?: string;
      companyName?: string;
      gstin?: string;
      stateCode?: string;
      creditLimit?: number;
      isVerifiedB2b?: boolean;
    };

    if (!body.name || !body.email || !body.password) {
      return NextResponse.json({ error: "Name, email, and password are required" }, { status: 400 });
    }
    if (body.password.length < 6) {
      return NextResponse.json({ error: "Password must be at least 6 characters" }, { status: 400 });
    }

    const role = body.role && ALLOWED_ROLES.includes(body.role) ? body.role : "WAREHOUSE";
    const email = body.email.trim().toLowerCase();

    const exists = await prisma.user.findUnique({ where: { email } });
    if (exists) {
      return NextResponse.json({ error: "An account with this email already exists" }, { status: 409 });
    }

    const passwordHash = await hashPassword(body.password);
    const created = await prisma.user.create({
      data: {
        name: body.name.trim(),
        email,
        passwordHash,
        role,
        phone: body.phone?.trim() || null,
        companyName: body.companyName?.trim() || null,
        gstin: body.gstin?.trim().toUpperCase() || null,
        stateCode: body.stateCode || SELLER_STATE_CODE,
        creditLimit: Number(body.creditLimit || 0),
        isVerifiedB2b: Boolean(body.isVerifiedB2b),
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        companyName: true,
        gstin: true,
        stateCode: true,
        creditLimit: true,
        isVerifiedB2b: true,
        createdAt: true,
      },
    });

    return NextResponse.json({ user: created }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to create user";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function PATCH(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin || admin.role !== "ADMIN") {
    return NextResponse.json({ error: "Only ADMIN accounts can modify user credentials" }, { status: 403 });
  }

  try {
    const body = (await req.json()) as {
      id?: string;
      role?: string;
      isVerifiedB2b?: boolean;
      creditLimit?: number;
      newPassword?: string;
    };

    if (!body.id) {
      return NextResponse.json({ error: "User id is required" }, { status: 400 });
    }

    const data: Record<string, unknown> = {};
    if (body.role && ALLOWED_ROLES.includes(body.role)) {
      data.role = body.role;
    }
    if (body.isVerifiedB2b !== undefined) {
      data.isVerifiedB2b = Boolean(body.isVerifiedB2b);
    }
    if (body.creditLimit !== undefined) {
      data.creditLimit = Number(body.creditLimit);
    }
    if (body.newPassword) {
      if (body.newPassword.length < 6) {
        return NextResponse.json({ error: "New password must be at least 6 characters" }, { status: 400 });
      }
      data.passwordHash = await hashPassword(body.newPassword);
    }

    const updated = await prisma.user.update({
      where: { id: body.id },
      data,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        companyName: true,
        gstin: true,
        creditLimit: true,
        isVerifiedB2b: true,
      },
    });

    return NextResponse.json({ user: updated });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to update user";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
