import Link from "next/link";
import { CATEGORIES } from "@/lib/types";

export default function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-white/10">
      <div className="mx-auto max-w-7xl px-5 py-12">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm">
            <div className="text-lg font-bold">
              AI <span className="text-gradient">作品集</span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-white/50">
              用 AI 创作视频、图片、文章、网站、桌面应用与手机 App，在这里集中展示我的作品与创意。
            </p>
          </div>
          <div className="flex flex-wrap gap-x-10 gap-y-3">
            {CATEGORIES.map((c) => (
              <Link
                key={c.key}
                href={`/category/${c.key}`}
                className="text-sm text-white/60 transition-colors hover:text-white"
              >
                {c.icon} {c.label}
              </Link>
            ))}
          </div>
        </div>
        <div className="mt-10 border-t border-white/5 pt-6 text-center text-xs text-white/30">
          © {new Date().getFullYear()} AI 作品集 · Made with AI
        </div>
      </div>
    </footer>
  );
}
