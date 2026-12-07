export interface QuantityTier {
  minQty: number;
  unitPrice: number;
}

export interface SpecField {
  key: string;
  label: string;
  unit?: string;
  type?: "text" | "number" | "select";
  options?: string[];
}

export const SELLER_STATE_CODE = "33"; // Tamil Nadu
export const SELLER_GSTIN = "33NLVPS2618F1ZH";
export const SELLER_NAME = "VEYON AUTOMATION";
export const SELLER_ADDRESS =
  "DOOR NO.9, SITE NO.G, KEERANATHAM ROAD, KARATTUMEDU, COIMBATORE-641035";

export const INDIAN_STATES: { code: string; name: string }[] = [
  { code: "27", name: "Maharashtra (27)" },
  { code: "29", name: "Karnataka (29)" },
  { code: "24", name: "Gujarat (24)" },
  { code: "33", name: "Tamil Nadu (33)" },
  { code: "07", name: "Delhi (07)" },
  { code: "06", name: "Haryana (06)" },
  { code: "09", name: "Uttar Pradesh (09)" },
  { code: "36", name: "Telangana (36)" },
  { code: "19", name: "West Bengal (19)" },
  { code: "08", name: "Rajasthan (08)" },
  { code: "23", name: "Madhya Pradesh (23)" },
  { code: "32", name: "Kerala (32)" },
];

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);
}

export function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function resolveUnitPrice(params: {
  sellingPrice: number;
  dealerPrice: number;
  wholesalePrice: number;
  quantityPricingRaw: string;
  quantity: number;
  userRole?: string | null;
}): { unitPrice: number; appliedTier: string } {
  const { sellingPrice, dealerPrice, wholesalePrice, quantityPricingRaw, quantity, userRole } = params;
  const tiers = safeJsonParse<QuantityTier[]>(quantityPricingRaw, []).sort(
    (a, b) => b.minQty - a.minQty
  );

  let basePrice = sellingPrice;
  let appliedTier = "Standard";

  if (userRole === "WHOLESALE") {
    basePrice = wholesalePrice;
    appliedTier = "Wholesale";
  } else if (userRole === "DEALER" || userRole === "CUSTOMER_B2B") {
    basePrice = dealerPrice;
    appliedTier = userRole === "DEALER" ? "Dealer" : "B2B";
  }

  for (const tier of tiers) {
    if (quantity >= tier.minQty && tier.unitPrice < basePrice) {
      return { unitPrice: tier.unitPrice, appliedTier: `Qty ${tier.minQty}+` };
    }
  }

  return { unitPrice: basePrice, appliedTier };
}

export function calculateGstBreakdown(params: {
  lineSubtotal: number;
  gstPercent: number;
  buyerStateCode: string;
}): {
  cgst: number;
  sgst: number;
  igst: number;
  totalTax: number;
  lineTotal: number;
} {
  const { lineSubtotal, gstPercent, buyerStateCode } = params;
  const totalTax = Number(((lineSubtotal * gstPercent) / 100).toFixed(2));
  const isIntraState = buyerStateCode === SELLER_STATE_CODE;

  if (isIntraState) {
    const half = Number((totalTax / 2).toFixed(2));
    const remainder = Number((totalTax - half).toFixed(2));
    return {
      cgst: half,
      sgst: remainder,
      igst: 0,
      totalTax,
      lineTotal: Number((lineSubtotal + totalTax).toFixed(2)),
    };
  }

  return {
    cgst: 0,
    sgst: 0,
    igst: totalTax,
    totalTax,
    lineTotal: Number((lineSubtotal + totalTax).toFixed(2)),
  };
}
