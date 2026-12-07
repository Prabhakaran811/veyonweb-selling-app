import { Prisma } from "@prisma/client";
import { prisma } from "./prisma";
import { safeJsonParse, SpecField, QuantityTier } from "./pricing";

export interface ProductQueryParams {
  q?: string;
  brand?: string;
  category?: string;
  readyStock?: boolean;
  featured?: boolean;
  newArrival?: boolean;
  bestSeller?: boolean;
  specialOffer?: boolean;
  minPrice?: number;
  maxPrice?: number;
  sort?: string;
  page?: number;
  limit?: number;
}

export async function searchCatalogProducts(params: ProductQueryParams) {
  const {
    q,
    brand,
    category,
    readyStock,
    featured,
    newArrival,
    bestSeller,
    specialOffer,
    minPrice,
    maxPrice,
    sort = "relevance",
    page = 1,
    limit = 24,
  } = params;

  const where: Prisma.ProductWhereInput = {};
  const andConditions: Prisma.ProductWhereInput[] = [];

  if (q && q.trim()) {
    const term = q.trim();
    andConditions.push({
      OR: [
        { mpn: { equals: term } },
        { sku: { equals: term } },
        { mpn: { contains: term } },
        { sku: { contains: term } },
        { name: { contains: term } },
        { description: { contains: term } },
        { specs: { contains: term } },
        { brand: { name: { contains: term } } },
        { category: { name: { contains: term } } },
      ],
    });
  }

  if (brand) {
    andConditions.push({ brand: { slug: brand } });
  }

  if (category) {
    const cat = await prisma.category.findUnique({
      where: { slug: category },
      include: { children: { select: { id: true } } },
    });
    if (cat) {
      const catIds = [cat.id, ...cat.children.map((c) => c.id)];
      andConditions.push({ categoryId: { in: catIds } });
    }
  }

  if (readyStock) {
    andConditions.push({ availableStock: { gt: 0 }, isReadyStock: true });
  }
  if (featured) andConditions.push({ isFeatured: true });
  if (newArrival) andConditions.push({ isNewArrival: true });
  if (bestSeller) andConditions.push({ isBestSeller: true });
  if (specialOffer) andConditions.push({ isSpecialOffer: true });
  if (typeof minPrice === "number" && !Number.isNaN(minPrice)) {
    andConditions.push({ sellingPrice: { gte: minPrice } });
  }
  if (typeof maxPrice === "number" && !Number.isNaN(maxPrice)) {
    andConditions.push({ sellingPrice: { lte: maxPrice } });
  }

  if (andConditions.length > 0) {
    where.AND = andConditions;
  }

  let orderBy: Prisma.ProductOrderByWithRelationInput[] = [
    { isFeatured: "desc" },
    { availableStock: "desc" },
    { createdAt: "desc" },
  ];
  if (sort === "price_asc") orderBy = [{ sellingPrice: "asc" }];
  else if (sort === "price_desc") orderBy = [{ sellingPrice: "desc" }];
  else if (sort === "newest") orderBy = [{ createdAt: "desc" }];
  else if (sort === "stock") orderBy = [{ availableStock: "desc" }];

  const [total, rawItems] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      include: {
        brand: true,
        category: { include: { parent: true } },
        warehouse: true,
      },
      orderBy,
      skip: Math.max(0, (page - 1) * limit),
      take: limit,
    }),
  ]);

  // Prioritize exact MPN/SKU matches at the top when q is given
  const items =
    q && q.trim()
      ? [...rawItems].sort((a, b) => {
          const term = q.trim().toLowerCase();
          const aExact =
            a.mpn.toLowerCase() === term || a.sku.toLowerCase() === term ? 0 : 1;
          const bExact =
            b.mpn.toLowerCase() === term || b.sku.toLowerCase() === term ? 0 : 1;
          if (aExact !== bExact) return aExact - bExact;
          const aPrefix =
            a.mpn.toLowerCase().startsWith(term) || a.sku.toLowerCase().startsWith(term)
              ? 0
              : 1;
          const bPrefix =
            b.mpn.toLowerCase().startsWith(term) || b.sku.toLowerCase().startsWith(term)
              ? 0
              : 1;
          return aPrefix - bPrefix;
        })
      : rawItems;

  return {
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
    items: items.map(serializeProduct),
  };
}

export function serializeProduct<
  T extends {
    specs: string;
    images: string;
    videos: string;
    quantityPricing: string;
    compatibleAccessories: string;
    alternativeProducts: string;
    category?: { specTemplate?: string | null } | null;
  }
>(p: T) {
  return {
    ...p,
    parsedSpecs: safeJsonParse<Record<string, string>>(p.specs, {}),
    parsedImages: safeJsonParse<string[]>(p.images, []),
    parsedVideos: safeJsonParse<string[]>(p.videos, []),
    parsedQuantityPricing: safeJsonParse<QuantityTier[]>(p.quantityPricing, []),
    parsedCompatibleAccessories: safeJsonParse<string[]>(p.compatibleAccessories, []),
    parsedAlternativeProducts: safeJsonParse<string[]>(p.alternativeProducts, []),
    parsedSpecTemplate: safeJsonParse<SpecField[]>(p.category?.specTemplate, []),
  };
}
