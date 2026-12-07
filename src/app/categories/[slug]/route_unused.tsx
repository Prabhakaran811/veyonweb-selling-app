import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { searchCatalogProducts } from "@/lib/catalog";
import { ProductCard } from "@/components/ProductCard";

export const dynamic = "force-dynamic";

export default async function CategoryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = await prisma.category.findUnique({
    where: { slug },
    include: {
      parent: true,
      children: { orderBy: { sortOrder: "asc" } },
    },
  });

  if (!category) notFound();

  const catalog = await searchCatalogProducts({ category: slug, limit: 48 });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6">
        <div className="text-xs text-slate-500 flex items-center gap-1.5">
          <Link href="/categories" className="hover:underline">Categories</Link>
          {category.parent && (
            <>
              <span>/</span>
              <Link href={`/categories/${category.parent.slug}`} className="hover:underline">
                {category.parent.name}
              </Link>
            </>
          )}
          <span>/</span>
          <span className="font-semibold text-slate-800">{category.name}</span>
        </div>
        <h1 className="mt-2 text-2xl font-extrabold text-slate-900">{category.name}</h1>
        {category.description && <p className="text-sm text-slate-600 mt-1">{category.description}</p>}
      </div>

      {category.children.length > 0 && (
        <div className="mb-6 flex flex-wrap gap-2">
          {category.children.map((sub) => (
            <Link
              key={sub.id}
              href={`/categories/${sub.slug}`}
              className="rounded-full border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-sky-600 hover:text-sky-700"
            >
              {sub.name}
            </Link>
          ))}
        </div>
      )}

      {catalog.items.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
          <p className="text-sm font-bold text-slate-800">
            Items in {category.name} are available on project sourcing &amp; RFQ.
          </p>
          <Link href="/rfq" className="mt-4 inline-block rounded-lg bg-slate-900 px-4 py-2 text-xs font-bold text-white">
            Submit RFQ for {category.name}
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
