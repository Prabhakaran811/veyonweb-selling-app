import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ShieldCheck, Info } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function BrandsPage() {
  const brands = await prisma.brand.findMany({
    orderBy: [{ isPopular: "desc" }, { name: "asc" }],
    include: { _count: { select: { products: true } } },
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Shop by Brand</h1>
          <p className="text-sm text-slate-600 mt-1">
            20+ global industrial automation, switchgear, sensor, and IIoT manufacturers.
          </p>
        </div>
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900 flex items-center gap-2">
          <Info className="h-4 w-4 shrink-0" />
          VEYON only displays Authorized Distributor badges when OEM authorization has been verified.
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {brands.map((brand) => (
          <Link
            key={brand.id}
            href={`/brands/${brand.slug}`}
            className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm hover:border-sky-500 transition flex flex-col justify-between"
          >
            <div>
              <img
                src={`/api/assets/brand/${brand.slug}`}
                alt={brand.name}
                className="h-16 w-full object-contain mb-3"
              />
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-extrabold text-slate-900">{brand.name}</h2>
                {brand.isAuthorizedDistributor && (
                  <span className="inline-flex items-center gap-1 rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                    <ShieldCheck className="h-3 w-3" /> OEM Brand
                  </span>
                )}
              </div>
              <div className="text-[11px] font-medium text-slate-500 mt-0.5">
                {brand.country} • {brand._count.products} catalog SKUs
              </div>
              <p className="mt-2 line-clamp-2 text-xs text-slate-600">{brand.description}</p>
            </div>
            <div className="mt-4 text-xs font-bold text-sky-700">View Brand Store →</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
