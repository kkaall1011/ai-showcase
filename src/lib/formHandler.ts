import { WorkInput } from "./db";
import { Category, Chapter } from "./types";
import {
  saveFile,
  generateVideoThumbnail,
  generateQrCode,
  generateWebsiteThumbnail,
} from "./storage";

const VALID_CATEGORIES: Category[] = [
  "video",
  "image",
  "article",
  "website",
  "desktop",
  "mobile",
];

function str(v: FormDataEntryValue | null): string {
  return typeof v === "string" ? v.trim() : "";
}

function isFile(v: FormDataEntryValue | null): v is File {
  return v instanceof File && v.size > 0 && v.name !== "";
}

/** Parse the JSON-encoded chapters field, keeping only non-empty chapters. */
function parseChapters(v: FormDataEntryValue | null): Chapter[] {
  const raw = str(v);
  if (!raw) return [];
  try {
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return [];
    return arr
      .map((c) => ({
        title: typeof c?.title === "string" ? c.title.trim() : "",
        content: typeof c?.content === "string" ? c.content : "",
      }))
      .filter((c) => c.title !== "" || c.content.trim() !== "");
  } catch {
    return [];
  }
}

/**
 * Parse a multipart form into a WorkInput, saving any uploaded files and
 * generating video thumbnails / QR codes as needed.
 */
export async function parseWorkForm(form: FormData): Promise<WorkInput> {
  const category = str(form.get("category")) as Category;
  if (!VALID_CATEGORIES.includes(category)) {
    throw new Error("无效的分类");
  }
  const title = str(form.get("title"));
  if (!title) throw new Error("请填写标题");

  const description = str(form.get("description"));
  const body = str(form.get("body")) || null;
  const chapters = parseChapters(form.get("chapters"));
  const linkUrl = str(form.get("linkUrl")) || null;
  const featured = str(form.get("featured")) === "on" || str(form.get("featured")) === "true";

  // Cover image (also used as video thumbnail / card image)
  let cover: string | null = str(form.get("existingCover")) || null;
  const coverFile = form.get("coverFile");
  if (isFile(coverFile)) {
    cover = await saveFile(coverFile);
  }

  // Video file
  let videoUrl: string | null = str(form.get("existingVideo")) || null;
  const videoFile = form.get("videoFile");
  if (isFile(videoFile)) {
    videoUrl = await saveFile(videoFile);
    // Auto-generate a thumbnail if no cover was explicitly provided.
    if (!cover) {
      const thumb = await generateVideoThumbnail(videoUrl);
      if (thumb) cover = thumb;
    }
  }

  // Screenshots (multiple). Start from any retained existing ones.
  const screenshots: string[] = [];
  const keptRaw = str(form.get("existingScreenshots"));
  if (keptRaw) {
    try {
      const arr = JSON.parse(keptRaw);
      if (Array.isArray(arr)) {
        for (const s of arr) if (typeof s === "string") screenshots.push(s);
      }
    } catch {
      /* ignore */
    }
  }
  const newShots = form.getAll("screenshotFiles");
  for (const shot of newShots) {
    if (isFile(shot)) {
      screenshots.push(await saveFile(shot));
    }
  }

  // QR code (mobile app). Prefer uploaded file; else optionally generate from link.
  let qrUrl: string | null = str(form.get("existingQr")) || null;
  const qrFile = form.get("qrFile");
  if (isFile(qrFile)) {
    qrUrl = await saveFile(qrFile);
  } else {
    const genQr =
      str(form.get("generateQr")) === "on" ||
      str(form.get("generateQr")) === "true";
    if (genQr && linkUrl) {
      qrUrl = await generateQrCode(linkUrl);
    }
  }

  // Website: if no cover was provided, auto-capture the homepage screenshot.
  if (category === "website" && !cover && linkUrl) {
    const shot = await generateWebsiteThumbnail(linkUrl);
    if (shot) cover = shot;
  }

  return {
    category,
    title,
    description,
    body,
    chapters,
    cover,
    videoUrl,
    linkUrl,
    qrUrl,
    screenshots,
    featured,
  };
}
