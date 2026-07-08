import { redirect } from "next/navigation";
import Link from "next/link";
import AdminBar from "@/components/AdminBar";
import DeleteWorkButton from "@/components/DeleteWorkButton";
import { isAuthenticated } from "@/lib/auth";
import { listWorks } from "@/lib/db";
import { CATEGORIES, categoryMeta } from "@/lib/types";

export const dynamic = "force-dynamic";

export default function AdminDashboard() {
  if (!isAuthenticated()) {
    redirect("/admin/login");
  }
  const works = listWorks();
  const counts: Record<string, number> = {};
  for (const w of works) counts[w.category] = (counts[w.category] ?? 0) + 1;

  return (
    <>
      <AdminBar />
      <main className="mx-auto max-w-6xl px-5 py-10">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">作品管理</h1>
            <p className="mt-1 text-sm text-white/50">
              共 {works.length} 件作品
            </p>
          </div>
          <Link
            href="/admin/new"
            className="rounded-full bg-gradient-to-r from-violet-500 to-sky-400 px-6 py-2.5 text-sm font-semibold text-white shadow-lg transition-transform hover:scale-105"
          >
            + 上传新作品
          </Link>
        </div>

        {/* Stat chips */}
        <div className="mb-8 grid grid-cols-3 gap-3 md:grid-cols-6">
          {CATEGORIES.map((c) => (
            <div
              key={c.key}
              className="rounded-xl border border-white/10 glass p-4 text-center"
            >
              <div className="text-2xl">{c.icon}</div>
              <div className="mt-1 text-xl font-bold">{counts[c.key] ?? 0}</div>
              <div className="text-xs text-white/50">{c.label}</div>
            </div>
          ))}
        </div>

        {/* List */}
        {works.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/15 py-20 text-center text-white/40">
            还没有作品，点击右上角上传第一件作品
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-white/10 glass">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10 text-left text-white/50">
                  <th className="px-4 py-3 font-medium">作品</th>
                  <th className="hidden px-4 py-3 font-medium sm:table-cell">
                    类型
                  </th>
                  <th className="hidden px-4 py-3 font-medium md:table-cell">
                    精选
                  </th>
                  <th className="px-4 py-3 text-right font-medium">操作</th>
                </tr>
              </thead>
              <tbody>
                {works.map((w) => {
                  const meta = categoryMeta(w.category);
                  return (
                    <tr
                      key={w.id}
                      className="border-b border-white/5 last:border-0 hover:bg-white/5"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="h-11 w-16 shrink-0 overflow-hidden rounded-lg bg-white/10">
                            {w.cover ? (
                              <img
                                src={w.cover}
                                alt=""
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div
                                className={`grid h-full w-full place-items-center bg-gradient-to-br ${meta?.gradient} text-lg`}
                              >
                                {meta?.icon}
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="truncate font-medium text-white">
                              {w.title}
                            </div>
                            <div className="truncate text-xs text-white/40">
                              {w.description || "—"}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="hidden px-4 py-3 sm:table-cell">
                        <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs">
                          {meta?.icon} {meta?.label}
                        </span>
                      </td>
                      <td className="hidden px-4 py-3 md:table-cell">
                        {w.featured === 1 ? (
                          <span className="text-amber-400">★</span>
                        ) : (
                          <span className="text-white/20">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href={`/works/${w.id}`}
                            target="_blank"
                            className="rounded-lg border border-white/15 px-3 py-1.5 text-xs text-white/70 hover:bg-white/10"
                          >
                            预览
                          </Link>
                          <Link
                            href={`/admin/edit/${w.id}`}
                            className="rounded-lg border border-white/15 px-3 py-1.5 text-xs text-white/70 hover:bg-white/10"
                          >
                            编辑
                          </Link>
                          <DeleteWorkButton id={w.id} />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </>
  );
}
