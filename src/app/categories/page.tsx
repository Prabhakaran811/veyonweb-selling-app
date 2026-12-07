import Link from "next/link";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function CategoriesPage() {
  const categories = await prisma.category.findMany({
    where: { parentId: null },
    orderBy: { sortOrder: "asc" },
    include: {
      children: {
        orderBy: { sortOrder: "asc" },
        include: { _count: { select: { products: true } } },
      },
    },
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-extrabold text-slate-900">Industrial Product Categories</h1>
        <p className="text-sm text-slate-600 mt-1">
          Complete hierarchical taxonomy covering Automation, Panel Components, Sensors, IIoT &amp; Wiring Accessories.
        </p>
      </div>

      <div className="space-y-6">
        {categories.map((cat) => (
          <div key={cat.id} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
              <div>
                <Link href={`/categories/${cat.slug}`} className="text-lg font-extrabold text-slate-900 hover:text-sky-700">
                  {cat.name}
                </Link>
                {cat.description && <p className="text-xs text-slate-500 mt-0.5">{cat.description}</p>}
              </div>
              <Link
                href={`/categories/${cat.slug}`}
                className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800"
              >
                Browse All →
              </Link>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {cat.children.map((sub) => (
                <Link
                  key={sub.id}
                  href={`/categories/${sub.slug}`}
                  className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-slate-800 hover:border-sky-500 hover:bg-sky-50/40"
                >
                  <span className="truncate pr-2">{sub.name}</span>
                  <span className="rounded bg-white px-2 py-0.5 text-[11px] font-bold text-slate-500 border border-slate-200 tabular-nums">
                    {sub._count.products}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
