"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

export default function AdminBar() {
  const router = useRouter();

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#070711]/70 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <Link href="/admin" className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-violet-500 to-sky-400 text-lg font-black text-white">
            A
          </span>
          <span className="font-bold">后台管理</span>
        </Link>
        <div className="flex items-center gap-2">
          <Link
            href="/"
            target="_blank"
            className="rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-sm text-white/80 hover:bg-white/10"
          >
            查看网站 ↗
          </Link>
          <button
            onClick={logout}
            className="rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-sm text-white/80 hover:bg-white/10"
          >
            退出登录
          </button>
        </div>
      </div>
    </header>
  );
}
