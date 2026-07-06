import Link from "next/link";
import { Work, categoryMeta } from "@/lib/types";

function PlaceholderCover({
  gradient,
  icon,
}: {
  gradient: string;
  icon: string;
}) {
  return (
    <div
      className={`flex h-full w-full items-center justify-center bg-gradient-to-br ${gradient}`}
    >
      <span className="text-5xl opacity-80 drop-shadow">{icon}</span>
    </div>
  );
}

export default function WorkCard({ work }: { work: Work }) {
  const meta = categoryMeta(work.category);
  const gradient = meta?.gradient ?? "from-slate-600 to-slate-800";
  const icon = meta?.icon ?? "✨";
  const isVideo = work.category === "video";

  return (
    <Link
      href={`/works/${work.id}`}
      className="card-hover group block overflow-hidden rounded-2xl border border-white/10 glass"
    >
      <div className="relative aspect-video w-full overflow-hidden bg-white/5">
        {work.cover ? (
          <img
            src={work.cover}
            alt={work.title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <PlaceholderCover gradient={gradient} icon={icon} />
        )}

        {isVideo && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/20 opacity-90 transition-opacity group-hover:bg-black/30">
            <span className="grid h-14 w-14 place-items-center rounded-full bg-white/90 text-slate-900 shadow-xl transition-transform group-hover:scale-110">
              <svg viewBox="0 0 24 24" className="ml-0.5 h-6 w-6 fill-current">
                <path d="M8 5v14l11-7z" />
              </svg>
            </span>
          </div>
        )}

        <span
          className={`absolute left-3 top-3 rounded-full bg-gradient-to-r ${gradient} px-2.5 py-0.5 text-xs font-semibold text-white shadow`}
        >
          {icon} {meta?.label}
        </span>
        {work.featured === 1 && (
          <span className="absolute right-3 top-3 rounded-full bg-amber-400/90 px-2.5 py-0.5 text-xs font-bold text-amber-950 shadow">
            ★ 精选
          </span>
        )}
      </div>

      <div className="p-4">
        <h3 className="line-clamp-2 text-base font-semibold text-white transition-colors group-hover:text-violet-200">
          {work.title}
        </h3>
        {work.description && (
          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-white/50">
            {work.description}
          </p>
        )}
      </div>
    </Link>
  );
}
