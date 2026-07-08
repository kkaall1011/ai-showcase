"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CATEGORIES, Category, Chapter, Work } from "@/lib/types";

interface Props {
  mode: "new" | "edit";
  initial?: Work;
}

const inputClass =
  "w-full rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm outline-none transition-colors focus:border-violet-400";
const labelClass = "mb-1.5 block text-sm font-medium text-white/80";
const hintClass = "mt-1 text-xs text-white/40";

function swap<T>(arr: T[], a: number, b: number): T[] {
  const next = [...arr];
  [next[a], next[b]] = [next[b], next[a]];
  return next;
}

export default function WorkForm({ mode, initial }: Props) {
  const router = useRouter();
  const [category, setCategory] = useState<Category>(
    initial?.category ?? "video"
  );
  const [featured, setFeatured] = useState<boolean>(initial?.featured === 1);
  const [generateQr, setGenerateQr] = useState<boolean>(false);
  const [chapters, setChapters] = useState<Chapter[]>(
    initial?.chapters ?? []
  );
  const [keptScreens, setKeptScreens] = useState<string[]>(
    initial?.screenshots ?? []
  );
  const [existingCover, setExistingCover] = useState<string | null>(
    initial?.cover ?? null
  );
  const [existingVideo, setExistingVideo] = useState<string | null>(
    initial?.videoUrl ?? null
  );
  const [existingQr, setExistingQr] = useState<string | null>(
    initial?.qrUrl ?? null
  );
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const isVideo = category === "video";
  const isImage = category === "image";
  const isArticle = category === "article";
  const isWebsite = category === "website";
  const isDesktop = category === "desktop";
  const isMobile = category === "mobile";
  const isLinkType = isWebsite || isDesktop || isMobile;

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const form = e.currentTarget;
      const fd = new FormData(form);
      // Carry over retained existing media.
      if (existingCover) fd.set("existingCover", existingCover);
      if (existingVideo) fd.set("existingVideo", existingVideo);
      if (existingQr) fd.set("existingQr", existingQr);
      fd.set("existingScreenshots", JSON.stringify(keptScreens));
      fd.set("chapters", JSON.stringify(chapters));

      const url =
        mode === "new" ? "/api/works" : `/api/works/${initial!.id}`;
      const method = mode === "new" ? "POST" : "PUT";
      const res = await fetch(url, { method, body: fd });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "保存失败");
        return;
      }
      router.push("/admin");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  const coverLabel = isVideo
    ? "视频封面 / 缩略图（可选，留空将自动从视频截取）"
    : isImage
      ? "主图片"
      : "封面图 / 主截图";

  const linkLabel = isWebsite
    ? "网站网址"
    : isDesktop
      ? "下载链接"
      : "下载链接（App / 小程序）";

  return (
    <form onSubmit={submit} className="space-y-6">
      {/* Category */}
      <div>
        <label className={labelClass}>作品类型</label>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c.key}
              type="button"
              onClick={() => setCategory(c.key)}
              className={`rounded-xl border px-4 py-2 text-sm transition-colors ${
                category === c.key
                  ? "border-violet-400 bg-violet-500/20 text-white"
                  : "border-white/15 bg-white/5 text-white/60 hover:bg-white/10"
              }`}
            >
              {c.icon} {c.label}
            </button>
          ))}
        </div>
        <input type="hidden" name="category" value={category} />
      </div>

      {/* Title */}
      <div>
        <label className={labelClass}>标题 *</label>
        <input
          name="title"
          required
          defaultValue={initial?.title ?? ""}
          placeholder="给作品起个名字"
          className={inputClass}
        />
      </div>

      {/* Description */}
      <div>
        <label className={labelClass}>简介</label>
        <textarea
          name="description"
          rows={3}
          defaultValue={initial?.description ?? ""}
          placeholder="简单介绍这件作品"
          className={inputClass}
        />
      </div>

      {/* Video upload */}
      {isVideo && (
        <div>
          <label className={labelClass}>视频文件 {mode === "new" ? "*" : ""}</label>
          {existingVideo && (
            <div className="mb-2 flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-3">
              <video
                src={existingVideo}
                className="h-16 w-28 rounded-lg object-cover"
                muted
              />
              <span className="flex-1 truncate text-xs text-white/50">
                已上传视频
              </span>
              <button
                type="button"
                onClick={() => setExistingVideo(null)}
                className="text-xs text-rose-400 hover:underline"
              >
                移除
              </button>
            </div>
          )}
          <input
            type="file"
            name="videoFile"
            accept="video/*"
            required={mode === "new" && !existingVideo}
            className={inputClass}
          />
          <p className={hintClass}>上传后会自动生成缩略图</p>
        </div>
      )}

      {/* Cover / main image */}
      <div>
        <label className={labelClass}>{coverLabel}</label>
        {existingCover && (
          <div className="mb-2 flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-3">
            <img
              src={existingCover}
              alt="封面"
              className="h-16 w-28 rounded-lg object-cover"
            />
            <span className="flex-1 truncate text-xs text-white/50">
              当前封面
            </span>
            <button
              type="button"
              onClick={() => setExistingCover(null)}
              className="text-xs text-rose-400 hover:underline"
            >
              移除
            </button>
          </div>
        )}
        <input
          type="file"
          name="coverFile"
          accept="image/*"
          required={isImage && mode === "new" && !existingCover}
          className={inputClass}
        />
      </div>

      {/* Article body + chapters */}
      {isArticle && (
        <div className="space-y-3">
          <div>
            <label className={labelClass}>正文（短文直接写这里，可选）</label>
            <textarea
              name="body"
              rows={8}
              defaultValue={initial?.body ?? ""}
              placeholder="短文/单章内容可直接写在这里；若使用下方“分章节”，长篇将按章节展示。"
              className={`${inputClass} font-mono leading-relaxed`}
            />
          </div>

          <div className="rounded-xl border border-white/10 bg-white/5 p-4">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <span className="text-sm font-medium text-white/80">
                  分章节（长篇小说 / 多章文章）
                </span>
                <p className={hintClass}>
                  添加章节后，阅读页会显示章节目录，读者可逐章查看、上一章 / 下一章翻页。
                </p>
              </div>
              <span className="shrink-0 rounded-full bg-white/10 px-2.5 py-1 text-xs text-white/60">
                {chapters.length} 章
              </span>
            </div>

            <div className="space-y-3">
              {chapters.map((ch, i) => (
                <div
                  key={i}
                  className="rounded-lg border border-white/10 bg-black/20 p-3"
                >
                  <div className="mb-2 flex items-center gap-2">
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-violet-500/25 text-xs text-white/80">
                      {i + 1}
                    </span>
                    <input
                      value={ch.title}
                      onChange={(e) =>
                        setChapters((prev) =>
                          prev.map((c, j) =>
                            j === i ? { ...c, title: e.target.value } : c
                          )
                        )
                      }
                      placeholder={`第 ${i + 1} 章标题`}
                      className="flex-1 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-sm outline-none focus:border-violet-400"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setChapters((prev) =>
                          i > 0
                            ? swap(prev, i, i - 1)
                            : prev
                        )
                      }
                      disabled={i === 0}
                      title="上移"
                      className="grid h-7 w-7 place-items-center rounded-lg border border-white/15 text-white/60 hover:bg-white/10 disabled:opacity-30"
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setChapters((prev) =>
                          i < prev.length - 1
                            ? swap(prev, i, i + 1)
                            : prev
                        )
                      }
                      disabled={i === chapters.length - 1}
                      title="下移"
                      className="grid h-7 w-7 place-items-center rounded-lg border border-white/15 text-white/60 hover:bg-white/10 disabled:opacity-30"
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setChapters((prev) => prev.filter((_, j) => j !== i))
                      }
                      title="删除本章"
                      className="grid h-7 w-7 place-items-center rounded-lg border border-white/15 text-rose-400 hover:bg-rose-500/20"
                    >
                      ✕
                    </button>
                  </div>
                  <textarea
                    value={ch.content}
                    onChange={(e) =>
                      setChapters((prev) =>
                        prev.map((c, j) =>
                          j === i ? { ...c, content: e.target.value } : c
                        )
                      )
                    }
                    rows={8}
                    placeholder="本章正文……"
                    className="w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 font-mono text-sm leading-relaxed outline-none focus:border-violet-400"
                  />
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() =>
                setChapters((prev) => [...prev, { title: "", content: "" }])
              }
              className="mt-3 rounded-full border border-white/15 px-4 py-2 text-sm text-white/70 hover:bg-white/10"
            >
              + 添加章节
            </button>
          </div>
        </div>
      )}

      {/* Link URL */}
      {isLinkType && (
        <div>
          <label className={labelClass}>{linkLabel}</label>
          <input
            name="linkUrl"
            type="url"
            defaultValue={initial?.linkUrl ?? ""}
            placeholder="https://"
            className={inputClass}
          />
        </div>
      )}

      {/* QR for mobile */}
      {isMobile && (
        <div className="rounded-xl border border-white/10 bg-white/5 p-4">
          <label className={labelClass}>二维码（小程序码 / 下载码）</label>
          {existingQr && (
            <div className="mb-2 flex items-center gap-3">
              <img
                src={existingQr}
                alt="二维码"
                className="h-20 w-20 rounded-lg bg-white object-contain p-1"
              />
              <button
                type="button"
                onClick={() => setExistingQr(null)}
                className="text-xs text-rose-400 hover:underline"
              >
                移除
              </button>
            </div>
          )}
          <input
            type="file"
            name="qrFile"
            accept="image/*"
            className={inputClass}
          />
          <label className="mt-3 flex items-center gap-2 text-sm text-white/70">
            <input
              type="checkbox"
              name="generateQr"
              checked={generateQr}
              onChange={(e) => setGenerateQr(e.target.checked)}
              className="h-4 w-4 accent-violet-500"
            />
            没有二维码？根据上面的下载链接自动生成
          </label>
        </div>
      )}

      {/* Screenshots */}
      {!isImage && (
        <div>
          <label className={labelClass}>
            {isArticle ? "配图（可选）" : "截图（可多选）"}
          </label>
          {keptScreens.length > 0 && (
            <div className="mb-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
              {keptScreens.map((s) => (
                <div
                  key={s}
                  className="relative overflow-hidden rounded-lg border border-white/10"
                >
                  <img src={s} alt="截图" className="aspect-video w-full object-cover" />
                  <button
                    type="button"
                    onClick={() =>
                      setKeptScreens((prev) => prev.filter((x) => x !== s))
                    }
                    className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-black/70 text-xs text-white hover:bg-rose-500"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}
          <input
            type="file"
            name="screenshotFiles"
            accept="image/*"
            multiple
            className={inputClass}
          />
        </div>
      )}

      {isImage && (
        <div>
          <label className={labelClass}>更多图片（可多选，可选）</label>
          {keptScreens.length > 0 && (
            <div className="mb-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
              {keptScreens.map((s) => (
                <div
                  key={s}
                  className="relative overflow-hidden rounded-lg border border-white/10"
                >
                  <img src={s} alt="图片" className="aspect-video w-full object-cover" />
                  <button
                    type="button"
                    onClick={() =>
                      setKeptScreens((prev) => prev.filter((x) => x !== s))
                    }
                    className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-black/70 text-xs text-white hover:bg-rose-500"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}
          <input
            type="file"
            name="screenshotFiles"
            accept="image/*"
            multiple
            className={inputClass}
          />
        </div>
      )}

      {/* Featured */}
      <label className="flex items-center gap-2 text-sm text-white/80">
        <input
          type="checkbox"
          name="featured"
          checked={featured}
          onChange={(e) => setFeatured(e.target.checked)}
          className="h-4 w-4 accent-violet-500"
        />
        设为精选（在首页突出展示）
      </label>

      {error && (
        <p className="rounded-lg bg-rose-500/10 px-4 py-2 text-sm text-rose-400">
          {error}
        </p>
      )}

      <div className="flex items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={saving}
          className="rounded-full bg-gradient-to-r from-violet-500 to-sky-400 px-7 py-2.5 text-sm font-semibold text-white transition-transform hover:scale-105 disabled:opacity-60"
        >
          {saving ? "保存中…" : mode === "new" ? "发布作品" : "保存修改"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/admin")}
          className="rounded-full border border-white/15 px-6 py-2.5 text-sm text-white/70 hover:bg-white/10"
        >
          取消
        </button>
      </div>
    </form>
  );
}
