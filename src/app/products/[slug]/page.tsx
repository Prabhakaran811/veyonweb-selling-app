import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { serializeProduct } from "@/lib/catalog";
import { ProductDetailActions } from "@/components/ProductDetailActions";
import { ProductCard } from "@/components/ProductCard";
import { FileText, BookOpen, Box, CheckCircle2, Clock, MapPin, Shield } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const raw = await prisma.product.findFirst({
    where: { OR: [{ slug }, { sku: slug }] },
    include: {
      brand: true,
      category: { include: { parent: true } },
      warehouse: true,
      supplier: true,
    },
  });

  if (!raw) notFound();
  const product = serializeProduct(raw);

  const [accessories, alternatives] = await Promise.all([
    product.parsedCompatibleAccessories.length
      ? prisma.product.findMany({
          where: { sku: { in: product.parsedCompatibleAccessories } },
          include: { brand: true, category: true },
        })
      : [],
    product.parsedAlternativeProducts.length
      ? prisma.product.findMany({
          where: { sku: { in: product.parsedAlternativeProducts } },
          include: { brand: true, category: true },
        })
      : [],
  ]);

  const templateMap = new Map(
    product.parsedSpecTemplate.map((f) => [f.key, `${f.label}${f.unit ? ` (${f.unit})` : ""}`])
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      {/* Breadcrumb */}
      <nav className="mb-5 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
        <Link href="/products" className="hover:underline">Products</Link>
        {product.category.parent && (
          <>
            <span>/</span>
            <Link href={`/categories/${product.category.parent.slug}`} className="hover:underline">
              {product.category.parent.name}
            </Link>
          </>
        )}
        <span>/</span>
        <Link href={`/categories/${product.category.slug}`} className="hover:underline">
          {product.category.name}
        </Link>
        <span>/</span>
        <span className="font-mono font-semibold text-slate-800">{product.mpn}</span>
      </nav>

      {/* Main Split Card */}
      <div className="grid gap-8 lg:grid-cols-12 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        {/* Image & Technical Downloads */}
        <div className="lg:col-span-5 space-y-4">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-4">
            <img
              src={product.parsedImages[0] || `/api/assets/product/${product.sku}`}
              alt={product.name}
              className="h-72 w-full object-contain"
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            <a
              href={product.datasheetUrl || `/api/assets/doc/datasheet/${product.sku}`}
              target="_blank"
              rel="noreferrer"
              className="flex flex-col items-center rounded-lg border border-slate-200 bg-slate-50 p-3 text-center text-xs font-semibold text-slate-700 hover:border-sky-500 hover:bg-sky-50"
            >
              <FileText className="h-4 w-4 text-sky-700 mb-1" />
              Datasheet PDF
            </a>
            <a
              href={product.manualUrl || `/api/assets/doc/manual/${product.sku}`}
              target="_blank"
              rel="noreferrer"
              className="flex flex-col items-center rounded-lg border border-slate-200 bg-slate-50 p-3 text-center text-xs font-semibold text-slate-700 hover:border-sky-500 hover:bg-sky-50"
            >
              <BookOpen className="h-4 w-4 text-sky-700 mb-1" />
              User Manual
            </a>
            <a
              href={product.cadUrl || `/api/assets/doc/cad/${product.sku}`}
              target="_blank"
              rel="noreferrer"
              className="flex flex-col items-center rounded-lg border border-slate-200 bg-slate-50 p-3 text-center text-xs font-semibold text-slate-700 hover:border-sky-500 hover:bg-sky-50"
            >
              <Box className="h-4 w-4 text-sky-700 mb-1" />
              CAD Specs
            </a>
          </div>
        </div>

        {/* Summary, Identifiers, Pricing, Stock */}
        <div className="lg:col-span-7 space-y-5">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href={`/brands/${product.brand.slug}`}
                className="rounded bg-slate-900 px-2.5 py-0.5 text-xs font-bold text-amber-400"
              >
                {product.brand.name}
              </Link>
              <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700">
                SKU: {product.sku}
              </span>
              <span className="rounded bg-sky-50 px-2 py-0.5 font-mono text-xs font-bold text-sky-800">
                MPN: {product.mpn}
              </span>
              <span className="rounded bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
                Lifecycle: {product.lifecycleStatus}
              </span>
            </div>
            <h1 className="mt-2.5 text-2xl font-extrabold text-slate-900">{product.name}</h1>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">{product.description}</p>
          </div>

          <ProductDetailActions
            product={{
              id: product.id,
              sku: product.sku,
              mpn: product.mpn,
              slug: product.slug,
              name: product.name,
              brandName: product.brand.name,
              image: product.parsedImages[0] || `/api/assets/product/${product.sku}`,
              hsnCode: product.hsnCode,
              gstPercent: product.gstPercent,
              moq: product.moq,
              availableStock: product.availableStock,
              sellingPrice: product.sellingPrice,
              mrp: product.mrp,
              dealerPrice: product.dealerPrice,
              wholesalePrice: product.wholesalePrice,
              quantityPricing: product.quantityPricing,
              parsedQuantityPricing: product.parsedQuantityPricing,
            }}
          />

          {/* Warehouse, Tax & Logistics Metadata */}
          <div className="grid gap-3 sm:grid-cols-2 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs">
            <div className="flex items-center gap-2">
              {product.availableStock > 0 ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
              ) : (
                <Clock className="h-4 w-4 text-amber-600 shrink-0" />
              )}
              <span>
                <strong>Stock:</strong> {product.availableStock} available ({product.reservedStock} reserved) • MOQ {product.moq}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-sky-700 shrink-0" />
              <span>
                <strong>Warehouse:</strong> {product.warehouse?.code || "WH-CBE-01"} ({product.warehouseLocation}) • Lead {product.leadTimeDays}d
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-slate-700 shrink-0" />
              <span>
                <strong>HSN / GST:</strong> <span className="font-mono">{product.hsnCode}</span> ({product.gstPercent}% GST)
              </span>
            </div>
            <div>
              <strong>Origin &amp; Warranty:</strong> {product.countryOfOrigin} • {product.warrantyPeriod}
            </div>
            <div>
              <strong>Dimensions:</strong> {product.dimensions}
            </div>
            <div>
              <strong>Weight:</strong> {product.weightKg} kg
            </div>
          </div>
        </div>
      </div>

      {/* Dynamic Technical Specifications Table */}
      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-extrabold text-slate-900 mb-4">
          Technical Specifications ({product.category.name})
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <tbody>
              {Object.entries(product.parsedSpecs).map(([key, value]) => (
                <tr key={key} className="border-b border-slate-200">
                  <th className="w-1/3 bg-slate-50 px-4 py-3 text-left text-xs font-bold text-slate-700">
                    {templateMap.get(key) || key}
                  </th>
                  <td className="px-4 py-3 text-xs font-medium text-slate-900">{String(value)}</td>
                </tr>
              ))}
              <tr className="border-b border-slate-200">
                <th className="w-1/3 bg-slate-50 px-4 py-3 text-left text-xs font-bold text-slate-700">
                  HSN Code / GST Rate
                </th>
                <td className="px-4 py-3 font-mono text-xs text-slate-900">
                  {product.hsnCode} — {product.gstPercent}% GST
                </td>
              </tr>
              <tr>
                <th className="w-1/3 bg-slate-50 px-4 py-3 text-left text-xs font-bold text-slate-700">
                  Brand Authorization Note
                </th>
                <td className="px-4 py-3 text-xs text-slate-600">
                  {product.brand.authorizationNote}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Compatible Accessories & Alternative Products */}
      {accessories.length > 0 && (
        <section className="mt-8">
          <h2 className="text-lg font-extrabold text-slate-900 mb-4">Compatible Accessories</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {accessories.map((p) => (
              <ProductCard key={p.id} product={serializeProduct(p)} />
            ))}
          </div>
        </section>
      )}

      {alternatives.length > 0 && (
        <section className="mt-8">
          <h2 className="text-lg font-extrabold text-slate-900 mb-4">Alternative / Cross-Reference Products</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {alternatives.map((p) => (
              <ProductCard key={p.id} product={serializeProduct(p)} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
