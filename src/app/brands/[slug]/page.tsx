import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { searchCatalogProducts } from "@/lib/catalog";
import { ProductCard } from "@/components/ProductCard";
import { ShieldCheck, Info, Globe } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function BrandDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const brand = await prisma.brand.findUnique({ where: { slug } });
  if (!brand) notFound();

  const catalog = await searchCatalogProducts({ brand: slug, limit: 48 });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      {/* Brand Header Card */}
      <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <img
              src={`/api/assets/brand/${brand.slug}`}
              alt={brand.name}
              className="h-20 w-52 object-contain rounded-lg border border-slate-100"
            />
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-2xl font-extrabold text-slate-900">{brand.name}</h1>
                {brand.isAuthorizedDistributor ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-0.5 text-xs font-bold text-emerald-800">
                    <ShieldCheck className="h-3.5 w-3.5" /> Verified Proprietary / Authorized
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-0.5 text-xs font-semibold text-slate-700">
                    <Info className="h-3.5 w-3.5" /> Independent Multi-Brand Supply
                  </span>
                )}
              </div>
              <p className="mt-2 max-w-2xl text-sm text-slate-600">{brand.description}</p>
              <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-slate-500">
                <span><strong>Manufacturer:</strong> {brand.manufacturerInfo}</span>
                <span><strong>Origin:</strong> {brand.country}</span>
                {brand.website && (
                  <a
                    href={brand.website}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-sky-700 hover:underline"
                  >
                    <Globe className="h-3.5 w-3.5" /> Official OEM Site
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
        {brand.authorizationNote && (
          <div className="mt-4 rounded-lg bg-slate-50 border border-slate-200 px-4 py-2 text-xs text-slate-600">
            {brand.authorizationNote}
          </div>
        )}
      </div>

      {catalog.items.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
          <h2 className="text-base font-bold text-slate-900">
            {brand.name} Parts Available on RFQ
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Submit your {brand.name} MPN list for same-day quotation and lead time confirmation.
          </p>
          <Link href="/rfq" className="mt-4 inline-block rounded-lg bg-slate-900 px-5 py-2 text-xs font-bold text-white">
            Request {brand.name} Quote
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {catalog.items.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
