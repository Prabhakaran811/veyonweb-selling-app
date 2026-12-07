import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { searchCatalogProducts } from "@/lib/catalog";
import { ProductCard } from "@/components/ProductCard";

export const dynamic = "force-dynamic";

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q : undefined;
  const brand = typeof sp.brand === "string" ? sp.brand : undefined;
  const category = typeof sp.category === "string" ? sp.category : undefined;
  const readyStock = sp.readyStock === "true";
  const newArrival = sp.newArrival === "true";
  const bestSeller = sp.bestSeller === "true";
  const specialOffer = sp.specialOffer === "true";
  const sort = typeof sp.sort === "string" ? sp.sort : "relevance";
  const page = typeof sp.page === "string" ? Math.max(1, Number(sp.page) || 1) : 1;

  const [catalog, brands, categories] = await Promise.all([
    searchCatalogProducts({
      q,
      brand,
      category,
      readyStock,
      newArrival,
      bestSeller,
      specialOffer,
      sort,
      page,
      limit: 24,
    }),
    prisma.brand.findMany({ orderBy: { name: "asc" } }),
    prisma.category.findMany({ where: { parentId: null }, orderBy: { sortOrder: "asc" }, include: { children: true } }),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            {q ? `Search Results for "${q}"` : "All Industrial Products"}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Showing {catalog.items.length} of {catalog.total} matching industrial SKUs
          </p>
        </div>

        <form action="/products" method="GET" className="flex flex-wrap items-center gap-2">
          {q && <input type="hidden" name="q" value={q} />}
          {brand && <input type="hidden" name="brand" value={brand} />}
          {category && <input type="hidden" name="category" value={category} />}
          {readyStock && <input type="hidden" name="readyStock" value="true" />}
          <select
            name="sort"
            defaultValue={sort}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800"
          >
            <option value="relevance">Sort: Relevance (Exact MPN First)</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="stock">Available Stock</option>
            <option value="newest">Newest Arrivals</option>
          </select>
          <button type="submit" className="rounded-lg bg-slate-900 px-3 py-2 text-xs font-bold text-white">
            Apply
          </button>
        </form>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Filter Sidebar */}
        <aside className="lg:col-span-3 space-y-5">
          <form action="/products" method="GET" className="rounded-xl border border-slate-200 bg-white p-4 space-y-4 shadow-sm">
            <h2 className="text-sm font-extrabold text-slate-900">Parametric Filters</h2>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">MPN / SKU / Keyword</label>
              <input
                name="q"
                defaultValue={q || ""}
                placeholder="e.g. 6ES7214, VFD, 24V"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
              <select
                name="category"
                defaultValue={category || ""}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              >
                <option value="">All Categories</option>
                {categories.map((parent) => (
                  <optgroup key={parent.id} label={parent.name}>
                    <option value={parent.slug}>{parent.name} (All)</option>
                    {parent.children.map((sub) => (
                      <option key={sub.id} value={sub.slug}>
                        — {sub.name}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Manufacturer / Brand</label>
              <select
                name="brand"
                defaultValue={brand || ""}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              >
                <option value="">All Brands (20)</option>
                {brands.map((b) => (
                  <option key={b.id} value={b.slug}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>

            <label className="flex items-center gap-2 text-xs font-medium text-slate-800">
              <input type="checkbox" name="readyStock" value="true" defaultChecked={readyStock} />
              Ready-Stock Only (Immediate Dispatch)
            </label>

            <div className="flex gap-2 pt-1">
              <button
                type="submit"
                className="flex-1 rounded-lg bg-sky-700 px-3 py-2 text-xs font-bold text-white hover:bg-sky-600"
              >
                Filter Catalog
              </button>
              <Link
                href="/products"
                className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Reset
              </Link>
            </div>
          </form>

          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs">
            <div className="font-bold text-amber-900">Need an unlisted part?</div>
            <p className="mt-1 text-amber-800">
              Submit your exact OEM MPN or upload a CSV BOM and our sourcing desk will quote within 4 hours.
            </p>
            <Link href="/rfq" className="mt-3 inline-block font-bold text-amber-950 underline">
              Request Quotation →
            </Link>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          {catalog.items.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
              <h3 className="text-base font-bold text-slate-900">No matching parts found</h3>
              <p className="mt-1 text-xs text-slate-500">
                Try searching with a partial MPN or submit an RFQ for custom sourcing.
              </p>
              <div className="mt-4 flex justify-center gap-3">
                <Link href="/products" className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-bold">
                  Clear Filters
                </Link>
                <Link href="/rfq" className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-bold text-white">
                  Request Quote for &ldquo;{q || "Part"}&rdquo;
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {catalog.items.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
