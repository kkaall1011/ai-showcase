export type Category =
  | "video"
  | "image"
  | "article"
  | "website"
  | "desktop"
  | "mobile";

export interface CategoryMeta {
  key: Category;
  label: string;
  labelEn: string;
  icon: string;
  gradient: string;
  description: string;
}

export const CATEGORIES: CategoryMeta[] = [
  {
    key: "video",
    label: "视频",
    labelEn: "Videos",
    icon: "🎬",
    gradient: "from-rose-500 to-orange-400",
    description: "AI 生成与剪辑的短片、动画与创意影像",
  },
  {
    key: "image",
    label: "图片",
    labelEn: "Images",
    icon: "🖼️",
    gradient: "from-fuchsia-500 to-pink-400",
    description: "AI 绘画、插画与视觉设计作品",
  },
  {
    key: "article",
    label: "文章",
    labelEn: "Articles",
    icon: "📖",
    gradient: "from-amber-500 to-yellow-400",
    description: "AI 协作创作的小说、随笔与长文",
  },
  {
    key: "website",
    label: "网站",
    labelEn: "Websites",
    icon: "🌐",
    gradient: "from-sky-500 to-cyan-400",
    description: "AI 打造的网页与在线应用",
  },
  {
    key: "desktop",
    label: "桌面应用",
    labelEn: "Desktop Apps",
    icon: "💻",
    gradient: "from-violet-500 to-indigo-400",
    description: "可下载安装的桌面软件",
  },
  {
    key: "mobile",
    label: "手机 App",
    labelEn: "Mobile Apps",
    icon: "📱",
    gradient: "from-emerald-500 to-teal-400",
    description: "手机应用与微信小程序，扫码即用",
  },
];

export function categoryMeta(key: string): CategoryMeta | undefined {
  return CATEGORIES.find((c) => c.key === key);
}

export interface Chapter {
  title: string;
  content: string;
}

export interface Work {
  id: number;
  category: Category;
  title: string;
  description: string;
  /** Long text body, used for articles / novels without chapters */
  body: string | null;
  /** Ordered chapters for long articles / novels */
  chapters: Chapter[];
  /** Cover image path (also used as the video thumbnail / card image) */
  cover: string | null;
  /** Uploaded video file path */
  videoUrl: string | null;
  /** External URL: website address or app download link */
  linkUrl: string | null;
  /** QR code image path (mobile app / mini-program) */
  qrUrl: string | null;
  /** JSON array of screenshot image paths */
  screenshots: string[];
  featured: number;
  createdAt: string;
  updatedAt: string;
}

export interface WorkRow {
  id: number;
  category: Category;
  title: string;
  description: string;
  body: string | null;
  chapters: string | null;
  cover: string | null;
  video_url: string | null;
  link_url: string | null;
  qr_url: string | null;
  screenshots: string | null;
  featured: number;
  created_at: string;
  updated_at: string;
}

export function rowToWork(row: WorkRow): Work {
  let screenshots: string[] = [];
  if (row.screenshots) {
    try {
      const parsed = JSON.parse(row.screenshots);
      if (Array.isArray(parsed)) screenshots = parsed.filter((s) => typeof s === "string");
    } catch {
      screenshots = [];
    }
  }
  let chapters: Chapter[] = [];
  if (row.chapters) {
    try {
      const parsed = JSON.parse(row.chapters);
      if (Array.isArray(parsed)) {
        chapters = parsed
          .filter(
            (c) => c && typeof c.title === "string" && typeof c.content === "string"
          )
          .map((c) => ({ title: c.title, content: c.content }));
      }
    } catch {
      chapters = [];
    }
  }
  return {
    id: row.id,
    category: row.category,
    title: row.title,
    description: row.description,
    body: row.body,
    chapters,
    cover: row.cover,
    videoUrl: row.video_url,
    linkUrl: row.link_url,
    qrUrl: row.qr_url,
    screenshots,
    featured: row.featured,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
