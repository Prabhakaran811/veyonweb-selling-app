import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { serializeProduct } from "@/lib/catalog";
import { ProductCard } from "@/components/ProductCard";
import {
  Cpu,
  Zap,
  Activity,
  Wifi,
  Cable,
  ArrowRight,
  FileSpreadsheet,
  ClipboardList,
  Headphones,
  Factory,
  CheckCircle2,
  ShieldAlert,
} from "lucide-react";

export const dynamic = "force-dynamic";

const categoryIcons: Record<string, React.ReactNode> = {
  "industrial-automation": <Cpu className="h-6 w-6 text-sky-600" />,
  "electrical-panel-components": <Zap className="h-6 w-6 text-amber-600" />,
  "industrial-sensors-instrumentation": <Activity className="h-6 w-6 text-emerald-600" />,
  "industrial-communication-iiot": <Wifi className="h-6 w-6 text-indigo-600" />,
  "electrical-wiring-accessories": <Cable className="h-6 w-6 text-slate-700" />,
};

export default async function HomePage() {
  const [topCategories, popularBrands, allProducts] = await Promise.all([
    prisma.category.findMany({
      where: { parentId: null },
      orderBy: { sortOrder: "asc" },
      include: { children: { take: 4, orderBy: { sortOrder: "asc" } } },
    }),
    prisma.brand.findMany({
      where: { isPopular: true },
      orderBy: { name: "asc" },
    }),
    prisma.product.findMany({
      include: { brand: true, category: true },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const serialized = allProducts.map(serializeProduct);
  const readyStock = serialized.filter((p) => p.availableStock > 0 && p.isReadyStock).slice(0, 4);
  const bestSellers = serialized.filter((p) => p.isBestSeller).slice(0, 4);
  const newArrivals = serialized.filter((p) => p.isNewArrival).slice(0, 4);
  const specialOffers = serialized.filter((p) => p.isSpecialOffer).slice(0, 4);

  return (
    <div>
      {/* Hero Section with Industrial Search & Procurement Actions */}
      <section className="bg-slate-950 text-white border-b border-slate-800">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-300">
              <span>VEYON AUTOMATION</span>
              <span>•</span>
              <span>B2B & B2C Industrial Material Supply</span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
              Industrial Automation, Panel Components &amp; IIoT Hardware
            </h1>
            <p className="max-w-2xl text-sm sm:text-base text-slate-300 leading-relaxed">
              Source PLCs, VFDs, HMIs, MCCBs, SMPS, Sensors, and Edge Gateways with exact MPN
              search, transparent tier pricing, instant GST tax invoices, and same-day ready-stock
              dispatch across India.
            </p>

            {/* Hero MPN Search Box */}
            <form action="/products" method="GET" className="flex max-w-xl">
              <input
                name="q"
                type="text"
                placeholder="Enter exact or partial MPN (e.g. 6ES7214, FX5U, VFD015EL43A)..."
                className="w-full rounded-l-lg border border-slate-700 bg-slate-900 px-4 py-3 text-sm text-white placeholder:text-slate-400 focus:border-amber-400 focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-r-lg bg-amber-500 px-6 py-3 text-sm font-bold text-slate-950 hover:bg-amber-400 transition shrink-0"
              >
                Find Part
              </button>
            </form>

            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/bom-upload"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-4 py-2.5 text-xs font-bold text-white hover:border-sky-500"
              >
                <FileSpreadsheet className="h-4 w-4 text-sky-400" /> Upload BOM (CSV)
              </Link>
              <Link
                href="/bulk-order"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-4 py-2.5 text-xs font-bold text-white hover:border-amber-500"
              >
                <ClipboardList className="h-4 w-4 text-amber-400" /> Quick Bulk Order
              </Link>
              <Link
                href="/rfq"
                className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-sky-500"
              >
                Request B2B Quote (RFQ)
              </Link>
            </div>
          </div>

          {/* Right Quick Specs / Trust Grid */}
          <div className="lg:col-span-5 grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-4">
              <div className="text-2xl font-extrabold text-amber-400 tabular-nums">20+</div>
              <div className="text-xs font-semibold text-white mt-1">Global OEM Brands</div>
              <p className="text-[11px] text-slate-400 mt-1">
                Siemens, Mitsubishi, Omron, Delta, Schneider, ABB, Moxa &amp; VEYON
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-4">
              <div className="text-2xl font-extrabold text-emerald-400 tabular-nums">100% GST</div>
              <div className="text-xs font-semibold text-white mt-1">HSN Compliant Billing</div>
              <p className="text-[11px] text-slate-400 mt-1">
                Automated CGST/SGST &amp; IGST tax invoices with input tax credit
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-4">
              <div className="text-2xl font-extrabold text-sky-400 tabular-nums">B2B Tiers</div>
              <div className="text-xs font-semibold text-white mt-1">Dealer &amp; Volume Slabs</div>
              <p className="text-[11px] text-slate-400 mt-1">
                Quantity breaks, MOQ rules &amp; Net-30 partner credit terms
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-4">
              <div className="text-2xl font-extrabold text-white tabular-nums">Same-Day</div>
              <div className="text-xs font-semibold text-white mt-1">Ready-Stock Dispatch</div>
              <p className="text-[11px] text-slate-400 mt-1">
                Fast pan-India shipping from Coimbatore &amp; Bengaluru fulfillment hubs
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Categories */}
      <section className="mx-auto max-w-7xl px-4 py-10">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">Featured Industrial Categories</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Parametric navigation across 5 core industrial domains &amp; 40+ subcategories
            </p>
          </div>
          <Link href="/categories" className="text-xs font-bold text-sky-700 hover:underline flex items-center gap-1">
            All Categories <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {topCategories.map((cat) => (
            <div
              key={cat.id}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm hover:border-sky-400 transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="rounded-lg bg-slate-50 p-2.5 border border-slate-100">
                    {categoryIcons[cat.slug] || <Cpu className="h-6 w-6 text-slate-700" />}
                  </div>
                </div>
                <Link
                  href={`/categories/${cat.slug}`}
                  className="mt-3 block text-sm font-bold text-slate-900 hover:text-sky-700"
                >
                  {cat.name}
                </Link>
                <ul className="mt-2 space-y-1 text-xs text-slate-600">
                  {cat.children.map((sub) => (
                    <li key={sub.id}>
                      <Link href={`/categories/${sub.slug}`} className="hover:text-sky-700 truncate block">
                        • {sub.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                href={`/categories/${cat.slug}`}
                className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-sky-700 hover:underline"
              >
                Browse range <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Popular Brands */}
      <section className="border-y border-slate-200 bg-white py-10">
        <div className="mx-auto max-w-7xl px-4">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
            <div>
              <h2 className="text-xl font-extrabold text-slate-900">Popular Automation &amp; Switchgear Brands</h2>
              <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1.5">
                <ShieldAlert className="h-3.5 w-3.5 text-amber-600" />
                Independent multi-brand procurement — authorization status is explicitly disclosed per brand.
              </p>
            </div>
            <Link href="/brands" className="text-xs font-bold text-sky-700 hover:underline flex items-center gap-1">
              View All 20 Brands <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
            {popularBrands.map((brand) => (
              <Link
                key={brand.id}
                href={`/brands/${brand.slug}`}
                className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-slate-50 p-3 text-center hover:border-sky-500 hover:bg-white transition"
              >
                <img
                  src={`/api/assets/brand/${brand.slug}`}
                  alt={brand.name}
                  className="h-12 w-full object-contain"
                />
                <span className="mt-1.5 text-xs font-bold text-slate-800">{brand.name}</span>
                <span className="text-[10px] text-slate-500">{brand.country}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Ready-Stock Products */}
      <section className="mx-auto max-w-7xl px-4 py-10">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-emerald-600" /> Ready-Stock Products (Same-Day Dispatch)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              In stock at VEYON Coimbatore (WH-CBE-01) &amp; Bengaluru (WH-BLR-02) hubs
            </p>
          </div>
          <Link href="/products?readyStock=true" className="text-xs font-bold text-sky-700 hover:underline">
            View all ready stock →
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {readyStock.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Best-Selling Products */}
      <section className="mx-auto max-w-7xl px-4 py-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">Best-Selling Industrial Components</h2>
            <p className="text-xs text-slate-500 mt-0.5">Most ordered by OEM panel builders &amp; factory maintenance teams</p>
          </div>
          <Link href="/products?bestSeller=true" className="text-xs font-bold text-sky-700 hover:underline">
            View all best-sellers →
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {bestSellers.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* New Arrivals & Special Offers */}
      <section className="mx-auto max-w-7xl px-4 py-10 grid gap-8 lg:grid-cols-2">
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-extrabold text-slate-900">New Arrivals</h2>
            <Link href="/products?newArrival=true" className="text-xs font-bold text-sky-700 hover:underline">
              Explore new →
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {newArrivals.slice(0, 2).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-extrabold text-slate-900">Special Offers &amp; Volume Deals</h2>
            <Link href="/products?specialOffer=true" className="text-xs font-bold text-sky-700 hover:underline">
              All offers →
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {specialOffers.slice(0, 2).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* Bulk Purchase Enquiry + Technical Assistance + Industrial Automation Solutions */}
      <section className="mx-auto max-w-7xl px-4 pb-14">
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="rounded-2xl bg-slate-900 p-6 text-white flex flex-col justify-between">
            <div>
              <div className="inline-flex rounded-lg bg-amber-500/20 p-2.5 text-amber-400">
                <FileSpreadsheet className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-lg font-bold">Bulk Purchase &amp; BOM Enquiry</h3>
              <p className="mt-2 text-xs text-slate-300 leading-relaxed">
                Building 10+ control panels or scheduling annual plant spares? Upload your CSV BOM or
                submit a bulk RFQ for project pricing and consolidated GST billing.
              </p>
            </div>
            <div className="mt-5 flex gap-3">
              <Link href="/bom-upload" className="rounded-lg bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400">
                Upload BOM
              </Link>
              <Link href="/rfq" className="rounded-lg border border-slate-700 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800">
                Submit RFQ
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 flex flex-col justify-between shadow-sm">
            <div>
              <div className="inline-flex rounded-lg bg-sky-50 p-2.5 text-sky-700">
                <Headphones className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-slate-900">Technical Application Assistance</h3>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                Need help sizing a VFD for a 3-phase hoist, migrating legacy PLCs, or selecting
                intrinsically safe proximity sensors? Talk directly to VEYON automation engineers.
              </p>
            </div>
            <div className="mt-5">
              <Link href="/support" className="inline-flex items-center gap-1.5 rounded-lg bg-sky-700 px-4 py-2 text-xs font-bold text-white hover:bg-sky-600">
                Open Support Ticket <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 flex flex-col justify-between shadow-sm">
            <div>
              <div className="inline-flex rounded-lg bg-emerald-50 p-2.5 text-emerald-700">
                <Factory className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-slate-900">Industrial Automation Solutions</h3>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                Turnkey MCC/PCC control panels, SCADA &amp; IIoT energy telemetry with VEYON EdgeLink
                gateways, and multi-axis motion retrofits engineered in Coimbatore.
              </p>
            </div>
            <div className="mt-5">
              <Link href="/about" className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-4 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50">
                Explore Solutions <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
