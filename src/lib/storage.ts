import fs from "fs";
import path from "path";
import crypto from "crypto";
import { execFile } from "child_process";
import { promisify } from "util";
import QRCode from "qrcode";

const execFileAsync = promisify(execFile);

/**
 * Uploads live outside /public so they are served by a dedicated route
 * handler (see src/app/uploads/[...path]/route.ts). Next.js `next start`
 * only serves files that existed in /public at build time, so runtime
 * uploads must not go there.
 */
export const UPLOAD_DIR = path.join(process.cwd(), "uploads");
/** Public URL prefix used in stored paths and served by the route handler. */
export const UPLOAD_URL_PREFIX = "/uploads";

function ensureDir() {
  if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  }
}

function sanitizeExt(name: string): string {
  const ext = path.extname(name).toLowerCase().replace(/[^a-z0-9.]/g, "");
  return ext && ext.length <= 6 ? ext : "";
}

function randomName(ext: string): string {
  return `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;
}

/** Resolve a stored public path (/uploads/xxx) to its filesystem path. */
export function uploadFsPath(publicPath: string): string {
  const name = path.basename(publicPath);
  return path.join(UPLOAD_DIR, name);
}

/** Save an uploaded File. Returns the public path (/uploads/..). */
export async function saveFile(file: File): Promise<string> {
  ensureDir();
  const ext = sanitizeExt(file.name);
  const filename = randomName(ext);
  const dest = path.join(UPLOAD_DIR, filename);
  const buffer = Buffer.from(await file.arrayBuffer());
  fs.writeFileSync(dest, buffer);
  return `${UPLOAD_URL_PREFIX}/${filename}`;
}

/** Generate a thumbnail (JPG) from a saved video's public path. Returns public path or null. */
export async function generateVideoThumbnail(
  videoPublicPath: string
): Promise<string | null> {
  ensureDir();
  const videoFsPath = uploadFsPath(videoPublicPath);
  if (!fs.existsSync(videoFsPath)) return null;
  const thumbName = randomName(".jpg");
  const thumbFsPath = path.join(UPLOAD_DIR, thumbName);
  const attempts: string[][] = [
    ["-y", "-ss", "00:00:01", "-i", videoFsPath, "-frames:v", "1", "-vf", "scale=1280:-2", thumbFsPath],
    ["-y", "-i", videoFsPath, "-frames:v", "1", "-vf", "scale=1280:-2", thumbFsPath],
  ];
  for (const args of attempts) {
    try {
      await execFileAsync("ffmpeg", args);
      if (fs.existsSync(thumbFsPath)) {
        return `${UPLOAD_URL_PREFIX}/${thumbName}`;
      }
    } catch {
      /* try next */
    }
  }
  return null;
}

/**
 * Capture a screenshot of a website's homepage to use as its thumbnail.
 * Uses headless Chromium via Playwright. Returns the public path, or null
 * if anything fails (missing browser, unreachable site, timeout, ...), so
 * callers can gracefully fall back to a placeholder.
 */
export async function generateWebsiteThumbnail(
  url: string
): Promise<string | null> {
  if (!/^https?:\/\//i.test(url)) return null;
  ensureDir();
  const filename = randomName(".jpg");
  const dest = path.join(UPLOAD_DIR, filename);
  let browser: import("playwright").Browser | null = null;
  try {
    const { chromium } = await import("playwright");
    browser = await chromium.launch({
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
    });
    const page = await browser.newPage({
      viewport: { width: 1280, height: 800 },
      deviceScaleFactor: 1,
    });
    await page.goto(url, { waitUntil: "networkidle", timeout: 25000 });
    // Give lazy content a brief moment to settle.
    await page.waitForTimeout(1500);
    await page.screenshot({
      path: dest,
      type: "jpeg",
      quality: 80,
      clip: { x: 0, y: 0, width: 1280, height: 800 },
    });
    if (fs.existsSync(dest)) {
      return `${UPLOAD_URL_PREFIX}/${filename}`;
    }
    return null;
  } catch {
    try {
      if (fs.existsSync(dest)) fs.unlinkSync(dest);
    } catch {
      /* ignore */
    }
    return null;
  } finally {
    if (browser) {
      try {
        await browser.close();
      } catch {
        /* ignore */
      }
    }
  }
}

/** Generate a QR code PNG for the given text. Returns public path. */
export async function generateQrCode(text: string): Promise<string> {
  ensureDir();
  const filename = randomName(".png");
  const dest = path.join(UPLOAD_DIR, filename);
  await QRCode.toFile(dest, text, {
    width: 512,
    margin: 2,
    color: { dark: "#0f172a", light: "#ffffff" },
  });
  return `${UPLOAD_URL_PREFIX}/${filename}`;
}
