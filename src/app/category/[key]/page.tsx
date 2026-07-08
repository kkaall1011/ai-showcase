import { notFound } from "next/navigation";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import WorkCard from "@/components/WorkCard";
import { listWorks } from "@/lib/db";
import { CATEGORIES, categoryMeta, Category } from "@/lib/types";

export const dynamic = "force-dynamic";

export default function CategoryPage({
  params,
}: {
  params: { key: string };
}) {
  const meta = categoryMeta(params.key);
  if (!meta) notFound();
  const works = listWorks(params.key as Category);

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-5">
        {/* Header banner */}
        <section className="py-14">
          <div
            className={`relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br ${meta.gradient} p-8 md:p-12`}
          >
            <div className="absolute inset-0 bg-black/40" />
            <div className="relative">
              <div className="text-5xl">{meta.icon}</div>
              <h1 className="mt-4 text-3xl font-black text-white md:text-4xl">
                {meta.label}
                <span className="ml-3 text-lg font-medium text-white/70">
                  {meta.labelEn}
                </span>
              </h1>
              <p className="mt-3 max-w-xl text-white/80">{meta.description}</p>
              <p className="mt-4 text-sm text-white/70">
                共 {works.length} 件作品
              </p>
            </div>
          </div>
        </section>

        {/* Category tabs */}
        <div className="mb-8 flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <Link
              key={c.key}
              href={`/category/${c.key}`}
              className={`rounded-full px-4 py-1.5 text-sm transition-colors ${
                c.key === meta.key
                  ? "bg-white text-slate-900"
                  : "border border-white/15 bg-white/5 text-white/70 hover:bg-white/10"
              }`}
            >
              {c.icon} {c.label}
            </Link>
          ))}
        </div>

        {/* Grid */}
        {works.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/15 py-24 text-center text-white/40">
            该分类下还没有作品
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 pb-6 sm:grid-cols-2 lg:grid-cols-3">
            {works.map((w) => (
              <WorkCard key={w.id} work={w} />
            ))}
          </div>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
