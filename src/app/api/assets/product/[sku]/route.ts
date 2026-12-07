import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ sku: string }> }
) {
  const { sku } = await context.params;
  const product = await prisma.product.findUnique({
    where: { sku },
    include: { brand: true, category: true },
  });

  const title = escapeXml(product?.brand.name || "VEYON");
  const mpn = escapeXml(product?.mpn || sku);
  const cat = escapeXml(product?.category.name || "Industrial Automation");
  const isVeyon = product?.brand.slug === "veyon";
  const accent = isVeyon ? "#F59E0B" : "#0EA5E9";
  const bgDark = "#0F172A";

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="450" viewBox="0 0 600 450">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#F8FAFC"/>
      <stop offset="100%" stop-color="#E2E8F0"/>
    </linearGradient>
    <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse">
      <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#CBD5E1" stroke-width="0.6" stroke-opacity="0.6"/>
    </pattern>
  </defs>
  <rect width="600" height="450" fill="url(#bg)"/>
  <rect width="600" height="450" fill="url(#grid)"/>
  <rect x="24" y="24" width="552" height="402" rx="14" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.5"/>
  <rect x="24" y="24" width="552" height="44" rx="14" fill="${bgDark}"/>
  <rect x="24" y="52" width="552" height="16" fill="${bgDark}"/>
  <text x="44" y="52" font-family="system-ui,Segoe UI,sans-serif" font-size="14" font-weight="700" fill="#FFFFFF">${title}</text>
  <text x="556" y="52" text-anchor="end" font-family="monospace" font-size="12" fill="${accent}">${escapeXml(sku)}</text>

  <!-- Stylized DIN-rail industrial hardware silhouette -->
  <g transform="translate(175, 105)">
    <rect x="0" y="30" width="250" height="175" rx="8" fill="#1E293B" stroke="#334155" stroke-width="2"/>
    <rect x="14" y="44" width="222" height="18" rx="3" fill="#0F172A"/>
    <circle cx="30" cy="53" r="4" fill="#22C55E"/>
    <circle cx="46" cy="53" r="4" fill="${accent}"/>
    <circle cx="62" cy="53" r="4" fill="#38BDF8"/>
    <rect x="14" y="74" width="132" height="76" rx="4" fill="#0F172A" stroke="#475569"/>
    <text x="80" y="106" text-anchor="middle" font-family="monospace" font-size="13" font-weight="700" fill="#E2E8F0">${mpn.slice(0, 18)}</text>
    <text x="80" y="128" text-anchor="middle" font-family="system-ui,sans-serif" font-size="10" fill="#94A3B8">INDUSTRIAL GRADE</text>
    <rect x="158" y="74" width="78" height="76" rx="4" fill="#334155"/>
    <line x1="168" y1="90" x2="226" y2="90" stroke="#94A3B8" stroke-width="2"/>
    <line x1="168" y1="104" x2="226" y2="104" stroke="#94A3B8" stroke-width="2"/>
    <line x1="168" y1="118" x2="226" y2="118" stroke="#94A3B8" stroke-width="2"/>
    <line x1="168" y1="132" x2="226" y2="132" stroke="#94A3B8" stroke-width="2"/>
    <!-- Terminal screws -->
    <g fill="#64748B">
      <rect x="16" y="164" width="22" height="28" rx="2"/>
      <rect x="44" y="164" width="22" height="28" rx="2"/>
      <rect x="72" y="164" width="22" height="28" rx="2"/>
      <rect x="100" y="164" width="22" height="28" rx="2"/>
      <rect x="128" y="164" width="22" height="28" rx="2"/>
      <rect x="156" y="164" width="22" height="28" rx="2"/>
      <rect x="184" y="164" width="22" height="28" rx="2"/>
      <rect x="212" y="164" width="22" height="28" rx="2"/>
    </g>
  </g>

  <rect x="44" y="348" width="512" height="54" rx="8" fill="#F8FAFC" stroke="#E2E8F0"/>
  <text x="60" y="371" font-family="system-ui,Segoe UI,sans-serif" font-size="12" font-weight="600" fill="#0F172A">MPN: ${mpn}</text>
  <text x="60" y="390" font-family="system-ui,Segoe UI,sans-serif" font-size="11" fill="#475569">${cat}</text>
  <text x="540" y="381" text-anchor="end" font-family="system-ui,sans-serif" font-size="11" font-weight="700" fill="#0F172A">VEYON INDUSTRIAL STORE</text>
</svg>`;

  return new NextResponse(svg, {
    headers: {
      "Content-Type": "image/svg+xml",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
