import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import WorkCard from "@/components/WorkCard";
import { listWorks, countByCategory } from "@/lib/db";
import { CATEGORIES } from "@/lib/types";

export const dynamic = "force-dynamic";

export default function Home() {
  const works = listWorks();
  const counts = countByCategory();
  const featured = works.filter((w) => w.featured === 1).slice(0, 6);
  const recent = works.slice(0, 8);
  const total = works.length;

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-5">
        {/* Hero */}
        <section className="relative py-20 text-center md:py-28">
          <div className="mx-auto max-w-3xl animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-medium text-white/70">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
              用 AI 创作 · 精心呈现
            </span>
            <h1 className="mt-6 text-4xl font-black leading-tight tracking-tight md:text-6xl">
              我的 <span className="text-gradient">AI 作品集</span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-white/60 md:text-lg">
              视频、图片、文章小说、网站、桌面应用与手机
              App，全部由我借助 AI 打造。一站式浏览、体验与下载。
            </p>
            <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="#categories"
                className="rounded-full bg-gradient-to-r from-violet-500 to-sky-400 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-500/30 transition-transform hover:scale-105"
              >
                浏览作品
              </Link>
              <Link
                href="/admin"
                className="rounded-full border border-white/15 bg-white/5 px-6 py-3 text-sm font-semibold text-white/80 transition-colors hover:bg-white/10"
              >
                进入后台
              </Link>
            </div>
          </div>
        </section>

        {/* Category cards */}
        <section id="categories" className="scroll-mt-20 py-6">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-bold md:text-3xl">作品分类</h2>
              <p className="mt-2 text-sm text-white/50">
                共 {total} 件作品，按类型探索
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
            {CATEGORIES.map((c, i) => (
              <Link
                key={c.key}
                href={`/category/${c.key}`}
                style={{ animationDelay: `${i * 60}ms` }}
                className="card-hover group relative animate-fade-up overflow-hidden rounded-2xl border border-white/10 glass p-6"
              >
                <div
                  className={`mb-4 grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br ${c.gradient} text-2xl shadow-lg`}
                >
                  {c.icon}
                </div>
                <div className="flex items-baseline justify-between">
                  <h3 className="text-lg font-bold text-white">{c.label}</h3>
                  <span className="text-sm font-medium text-white/40">
                    {counts[c.key] ?? 0}
                  </span>
                </div>
                <p className="mt-1.5 line-clamp-2 text-sm text-white/50">
                  {c.description}
                </p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-violet-300 opacity-0 transition-opacity group-hover:opacity-100">
                  查看全部 →
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Featured */}
        {featured.length > 0 && (
          <section className="py-14">
            <div className="mb-8 flex items-center gap-3">
              <h2 className="text-2xl font-bold md:text-3xl">✨ 精选作品</h2>
            </div>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((w) => (
                <WorkCard key={w.id} work={w} />
              ))}
            </div>
          </section>
        )}

        {/* Recent */}
        <section className="py-14">
          <div className="mb-8 flex items-center justify-between">
            <h2 className="text-2xl font-bold md:text-3xl">最新上传</h2>
          </div>
          {recent.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/15 py-20 text-center text-white/40">
              还没有作品，去
              <Link href="/admin" className="mx-1 text-violet-300 underline">
                后台
              </Link>
              上传第一件吧
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {recent.map((w) => (
                <WorkCard key={w.id} work={w} />
              ))}
            </div>
          )}
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
