"use client";

import { useState } from "react";
import { Chapter } from "@/lib/types";

interface Props {
  chapters: Chapter[];
}

export default function ChapterReader({ chapters }: Props) {
  const [active, setActive] = useState(0);
  if (chapters.length === 0) return null;

  const current = chapters[Math.min(active, chapters.length - 1)];

  return (
    <div className="grid gap-6 md:grid-cols-[220px_1fr]">
      {/* Table of contents */}
      <aside className="md:sticky md:top-24 md:self-start">
        <h3 className="mb-3 text-sm font-semibold text-white/60">
          目录（{chapters.length} 章）
        </h3>
        <ol className="max-h-[60vh] space-y-1 overflow-y-auto pr-1">
          {chapters.map((ch, i) => (
            <li key={i}>
              <button
                type="button"
                onClick={() => setActive(i)}
                className={`w-full truncate rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                  i === active
                    ? "bg-violet-500/25 text-white"
                    : "text-white/60 hover:bg-white/10"
                }`}
              >
                <span className="mr-1.5 text-white/40">{i + 1}.</span>
                {ch.title || `第 ${i + 1} 章`}
              </button>
            </li>
          ))}
        </ol>
      </aside>

      {/* Current chapter */}
      <div className="min-w-0">
        <div className="rounded-2xl border border-white/10 glass p-6 md:p-10">
          <h2 className="mb-6 text-2xl font-bold text-white">
            {current.title || `第 ${active + 1} 章`}
          </h2>
          <div className="prose-cn text-white/80">{current.content}</div>
        </div>

        <div className="mt-5 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setActive((i) => Math.max(0, i - 1))}
            disabled={active === 0}
            className="rounded-full border border-white/15 px-5 py-2 text-sm text-white/70 transition-colors hover:bg-white/10 disabled:opacity-30"
          >
            ← 上一章
          </button>
          <span className="text-xs text-white/40">
            {active + 1} / {chapters.length}
          </span>
          <button
            type="button"
            onClick={() =>
              setActive((i) => Math.min(chapters.length - 1, i + 1))
            }
            disabled={active === chapters.length - 1}
            className="rounded-full border border-white/15 px-5 py-2 text-sm text-white/70 transition-colors hover:bg-white/10 disabled:opacity-30"
          >
            下一章 →
          </button>
        </div>
      </div>
    </div>
  );
}
