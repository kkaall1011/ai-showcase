"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function DeleteWorkButton({ id }: { id: number }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function del() {
    if (!confirm("确定要删除这件作品吗？此操作不可撤销。")) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/works/${id}`, { method: "DELETE" });
      if (res.ok) {
        router.refresh();
      } else {
        alert("删除失败");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      onClick={del}
      disabled={busy}
      className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-300 transition-colors hover:bg-rose-500/20 disabled:opacity-50"
    >
      {busy ? "删除中…" : "删除"}
    </button>
  );
}
