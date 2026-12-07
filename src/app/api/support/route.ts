import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      name?: string;
      email?: string;
      phone?: string;
      companyName?: string;
      topic?: string;
      relatedSku?: string;
      message?: string;
    };

    if (!body.name || !body.email || !body.message) {
      return NextResponse.json({ error: "Name, email, and message are required" }, { status: 400 });
    }

    const ticketNumber = `SUP-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`;
    const ticket = await prisma.supportTicket.create({
      data: {
        ticketNumber,
        name: body.name.trim(),
        email: body.email.trim(),
        phone: body.phone?.trim() || null,
        companyName: body.companyName?.trim() || null,
        topic: body.topic || "Technical Engineering Support",
        relatedSku: body.relatedSku?.trim() || null,
        message: body.message.trim(),
      },
    });

    return NextResponse.json({ ticket }, { status: 201 });
  } catch (err) {
    console.error("Support ticket error:", err);
    return NextResponse.json({ error: "Failed to submit support ticket" }, { status: 500 });
  }
}
