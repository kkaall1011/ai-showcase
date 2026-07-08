import { redirect } from "next/navigation";
import Link from "next/link";
import AdminBar from "@/components/AdminBar";
import WorkForm from "@/components/WorkForm";
import { isAuthenticated } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default function NewWorkPage() {
  if (!isAuthenticated()) {
    redirect("/admin/login");
  }
  return (
    <>
      <AdminBar />
      <main className="mx-auto max-w-3xl px-5 py-10">
        <Link
          href="/admin"
          className="text-sm text-white/50 hover:text-white"
        >
          ← 返回列表
        </Link>
        <h1 className="mb-8 mt-3 text-2xl font-bold">上传新作品</h1>
        <div className="rounded-2xl border border-white/10 glass p-6 md:p-8">
          <WorkForm mode="new" />
        </div>
      </main>
    </>
  );
}
