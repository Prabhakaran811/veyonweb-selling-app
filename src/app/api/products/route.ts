import { NextRequest, NextResponse } from "next/server";
import { searchCatalogProducts } from "@/lib/catalog";

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const result = await searchCatalogProducts({
    q: sp.get("q") || undefined,
    brand: sp.get("brand") || undefined,
    category: sp.get("category") || undefined,
    readyStock: sp.get("readyStock") === "true",
    featured: sp.get("featured") === "true",
    newArrival: sp.get("newArrival") === "true",
    bestSeller: sp.get("bestSeller") === "true",
    specialOffer: sp.get("specialOffer") === "true",
    minPrice: sp.get("minPrice") ? Number(sp.get("minPrice")) : undefined,
    maxPrice: sp.get("maxPrice") ? Number(sp.get("maxPrice")) : undefined,
    sort: sp.get("sort") || "relevance",
    page: sp.get("page") ? Number(sp.get("page")) : 1,
    limit: sp.get("limit") ? Math.min(100, Number(sp.get("limit"))) : 24,
  });

  return NextResponse.json(result);
}
