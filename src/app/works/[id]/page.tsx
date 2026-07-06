import { notFound } from "next/navigation";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import Gallery from "@/components/Gallery";
import ChapterReader from "@/components/ChapterReader";
import { getWork } from "@/lib/db";
import { categoryMeta } from "@/lib/types";

export const dynamic = "force-dynamic";

function formatDate(s: string): string {
  const d = new Date(s.replace(" ", "T") + "Z");
  if (isNaN(d.getTime())) return s;
  return d.toLocaleDateString("zh-CN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export default function WorkDetail({ params }: { params: { id: string } }) {
  const work = getWork(Number(params.id));
  if (!work) notFound();
  const meta = categoryMeta(work.category);
  const gradient = meta?.gradient ?? "from-slate-600 to-slate-800";

  const isVideo = work.category === "video";
  const isImage = work.category === "image";
  const isArticle = work.category === "article";
  const isWebsite = work.category === "website";
  const isDesktop = work.category === "desktop";
  const isMobile = work.category === "mobile";

  const linkLabel = isWebsite
    ? "访问网站"
    : isDesktop
      ? "下载桌面应用"
      : isMobile
        ? "下载手机 App"
        : "查看链接";

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-5xl px-5 py-10">
        {/* Breadcrumb */}
        <nav className="mb-6 flex items-center gap-2 text-sm text-white/40">
          <Link href="/" className="hover:text-white">
            首页
          </Link>
          <span>/</span>
          <Link
            href={`/category/${work.category}`}
            className="hover:text-white"
          >
            {meta?.label}
          </Link>
          <span>/</span>
          <span className="text-white/70">{work.title}</span>
        </nav>

        {/* Title */}
        <header className="mb-8">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r ${gradient} px-3 py-1 text-xs font-semibold text-white`}
          >
            {meta?.icon} {meta?.label}
          </span>
          <h1 className="mt-4 text-3xl font-black leading-tight md:text-4xl">
            {work.title}
          </h1>
          <p className="mt-2 text-sm text-white/40">
            上传于 {formatDate(work.createdAt)}
          </p>
        </header>

        {/* Primary media */}
        {isVideo && work.videoUrl && (
          <div className="mb-8 overflow-hidden rounded-2xl border border-white/10 bg-black">
            <video
              controls
              poster={work.cover ?? undefined}
              className="aspect-video w-full"
              src={work.videoUrl}
            />
          </div>
        )}

        {isImage && work.cover && (
          <div className="mb-8 overflow-hidden rounded-2xl border border-white/10 bg-white/5">
            <img
              src={work.cover}
              alt={work.title}
              className="w-full object-contain"
            />
          </div>
        )}

        {!isVideo && !isImage && work.cover && (
          <div className="mb-8 overflow-hidden rounded-2xl border border-white/10 bg-white/5">
            <img
              src={work.cover}
              alt={work.title}
              className="w-full object-cover"
            />
          </div>
        )}

        {/* Description */}
        {work.description && (
          <section className="mb-8">
            <h2 className="mb-3 text-lg font-bold text-white/90">简介</h2>
            <p className="whitespace-pre-wrap leading-relaxed text-white/70">
              {work.description}
            </p>
          </section>
        )}

        {/* Action buttons for link-based types + QR */}
        {(work.linkUrl || work.qrUrl) && (
          <section className="mb-8 rounded-2xl border border-white/10 glass p-6">
            <div className="flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-lg font-bold text-white/90">
                  {isMobile ? "获取应用" : isWebsite ? "在线访问" : "获取"}
                </h2>
                {work.linkUrl && (
                  <p className="mt-1 max-w-md break-all text-sm text-white/40">
                    {work.linkUrl}
                  </p>
                )}
                {work.linkUrl && (
                  <a
                    href={work.linkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`mt-4 inline-flex items-center gap-2 rounded-full bg-gradient-to-r ${gradient} px-6 py-3 text-sm font-semibold text-white shadow-lg transition-transform hover:scale-105`}
                  >
                    {linkLabel} →
                  </a>
                )}
              </div>
              {work.qrUrl && (
                <div className="flex flex-col items-center gap-2">
                  <div className="overflow-hidden rounded-xl bg-white p-2">
                    <img
                      src={work.qrUrl}
                      alt="二维码"
                      className="h-36 w-36 object-contain"
                    />
                  </div>
                  <span className="text-xs text-white/50">扫码打开 / 下载</span>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Article: chaptered reader takes precedence over single body */}
        {isArticle && work.chapters.length > 0 && (
          <section className="mb-8">
            <ChapterReader chapters={work.chapters} />
          </section>
        )}

        {isArticle && work.chapters.length === 0 && work.body && (
          <section className="mb-8 rounded-2xl border border-white/10 glass p-6 md:p-10">
            <div className="prose-cn text-white/80">{work.body}</div>
          </section>
        )}

        {/* Screenshots */}
        {work.screenshots.length > 0 && (
          <section className="mb-8">
            <h2 className="mb-4 text-lg font-bold text-white/90">
              {isImage ? "更多图片" : "截图"}
            </h2>
            <Gallery images={work.screenshots} />
          </section>
        )}

        <div className="pt-4">
          <Link
            href={`/category/${work.category}`}
            className="text-sm text-violet-300 hover:text-violet-200"
          >
            ← 返回{meta?.label}列表
          </Link>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
