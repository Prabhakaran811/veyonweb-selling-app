export interface CartItem {
  productId: string;
  sku: string;
  mpn: string;
  slug: string;
  name: string;
  brandName: string;
  image: string;
  hsnCode: string;
  gstPercent: number;
  moq: number;
  availableStock: number;
  sellingPrice: number;
  dealerPrice: number;
  wholesalePrice: number;
  quantityPricing: string;
  quantity: number;
}
