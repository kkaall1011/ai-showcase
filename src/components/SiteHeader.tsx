"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CATEGORIES } from "@/lib/types";

export default function SiteHeader() {
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#070711]/70 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5">
        <Link href="/" className="flex items-center gap-2 group">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-violet-500 to-sky-400 text-lg font-black text-white shadow-lg shadow-violet-500/30">
            A
          </span>
          <span className="text-lg font-bold tracking-tight">
            AI <span className="text-gradient">作品集</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {CATEGORIES.map((c) => {
            const active = pathname === `/category/${c.key}`;
            return (
              <Link
                key={c.key}
                href={`/category/${c.key}`}
                className={`rounded-full px-3.5 py-1.5 text-sm transition-colors ${
                  active
                    ? "bg-white/10 text-white"
                    : "text-white/60 hover:bg-white/5 hover:text-white"
                }`}
              >
                {c.label}
              </Link>
            );
          })}
        </nav>

        <Link
          href="/admin"
          className="rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-sm font-medium text-white/80 transition-colors hover:bg-white/10 hover:text-white"
        >
          后台管理
        </Link>
      </div>
    </header>
  );
}
