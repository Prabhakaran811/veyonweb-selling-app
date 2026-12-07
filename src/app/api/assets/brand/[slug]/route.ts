import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

function escapeXml(str: string): string {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const brand = await prisma.brand.findUnique({ where: { slug } });
  const name = escapeXml(brand?.name || slug.toUpperCase());
  const country = escapeXml(brand?.country || "Global");
  const isVeyon = slug === "veyon";

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="280" height="100" viewBox="0 0 280 100">
  <rect width="280" height="100" rx="10" fill="${isVeyon ? "#0F172A" : "#FFFFFF"}" stroke="${isVeyon ? "#F59E0B" : "#CBD5E1"}" stroke-width="2"/>
  <rect x="14" y="20" width="8" height="60" rx="4" fill="${isVeyon ? "#F59E0B" : "#0284C7"}"/>
  <text x="36" y="50" font-family="system-ui,Segoe UI,sans-serif" font-size="20" font-weight="800" fill="${isVeyon ? "#FFFFFF" : "#0F172A"}">${name}</text>
  <text x="36" y="72" font-family="system-ui,Segoe UI,sans-serif" font-size="11" font-weight="600" fill="${isVeyon ? "#FCD34D" : "#64748B"}">${country.toUpperCase()} • AUTOMATION</text>
</svg>`;

  return new NextResponse(svg, {
    headers: { "Content-Type": "image/svg+xml", "Cache-Control": "public, max-age=3600" },
  });
}
