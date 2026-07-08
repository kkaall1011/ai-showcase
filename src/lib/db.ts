import Database from "better-sqlite3";
import fs from "fs";
import path from "path";
import {
  Category,
  Chapter,
  Work,
  WorkRow,
  rowToWork,
} from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "app.db");

function getDb(): Database.Database {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const db = new Database(DB_PATH);
  db.pragma("journal_mode = WAL");
  db.exec(`
    CREATE TABLE IF NOT EXISTS works (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      body TEXT,
      chapters TEXT,
      cover TEXT,
      video_url TEXT,
      link_url TEXT,
      qr_url TEXT,
      screenshots TEXT,
      featured INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
  // Migrate older databases that predate the chapters column.
  const cols = db.prepare("PRAGMA table_info(works)").all() as {
    name: string;
  }[];
  if (!cols.some((c) => c.name === "chapters")) {
    db.exec("ALTER TABLE works ADD COLUMN chapters TEXT");
  }
  return db;
}

// A single connection is fine for this app.
let _db: Database.Database | null = null;
function db(): Database.Database {
  if (!_db) _db = getDb();
  return _db;
}

export interface WorkInput {
  category: Category;
  title: string;
  description?: string;
  body?: string | null;
  chapters?: Chapter[];
  cover?: string | null;
  videoUrl?: string | null;
  linkUrl?: string | null;
  qrUrl?: string | null;
  screenshots?: string[];
  featured?: boolean;
}

export function listWorks(category?: Category): Work[] {
  const rows = category
    ? (db()
        .prepare(
          "SELECT * FROM works WHERE category = ? ORDER BY featured DESC, created_at DESC"
        )
        .all(category) as WorkRow[])
    : (db()
        .prepare("SELECT * FROM works ORDER BY featured DESC, created_at DESC")
        .all() as WorkRow[]);
  return rows.map(rowToWork);
}

export function countByCategory(): Record<string, number> {
  const rows = db()
    .prepare("SELECT category, COUNT(*) as c FROM works GROUP BY category")
    .all() as { category: string; c: number }[];
  const out: Record<string, number> = {};
  for (const r of rows) out[r.category] = r.c;
  return out;
}

export function getWork(id: number): Work | null {
  const row = db().prepare("SELECT * FROM works WHERE id = ?").get(id) as
    | WorkRow
    | undefined;
  return row ? rowToWork(row) : null;
}

export function createWork(input: WorkInput): Work {
  const stmt = db().prepare(`
    INSERT INTO works
      (category, title, description, body, chapters, cover, video_url, link_url, qr_url, screenshots, featured)
    VALUES
      (@category, @title, @description, @body, @chapters, @cover, @video_url, @link_url, @qr_url, @screenshots, @featured)
  `);
  const info = stmt.run({
    category: input.category,
    title: input.title,
    description: input.description ?? "",
    body: input.body ?? null,
    chapters: JSON.stringify(input.chapters ?? []),
    cover: input.cover ?? null,
    video_url: input.videoUrl ?? null,
    link_url: input.linkUrl ?? null,
    qr_url: input.qrUrl ?? null,
    screenshots: JSON.stringify(input.screenshots ?? []),
    featured: input.featured ? 1 : 0,
  });
  return getWork(Number(info.lastInsertRowid))!;
}

export function updateWork(id: number, input: WorkInput): Work | null {
  const existing = getWork(id);
  if (!existing) return null;
  const stmt = db().prepare(`
    UPDATE works SET
      category = @category,
      title = @title,
      description = @description,
      body = @body,
      chapters = @chapters,
      cover = @cover,
      video_url = @video_url,
      link_url = @link_url,
      qr_url = @qr_url,
      screenshots = @screenshots,
      featured = @featured,
      updated_at = datetime('now')
    WHERE id = @id
  `);
  stmt.run({
    id,
    category: input.category,
    title: input.title,
    description: input.description ?? "",
    body: input.body ?? null,
    chapters: JSON.stringify(input.chapters ?? []),
    cover: input.cover ?? null,
    video_url: input.videoUrl ?? null,
    link_url: input.linkUrl ?? null,
    qr_url: input.qrUrl ?? null,
    screenshots: JSON.stringify(input.screenshots ?? []),
    featured: input.featured ? 1 : 0,
  });
  return getWork(id);
}

export function deleteWork(id: number): boolean {
  const info = db().prepare("DELETE FROM works WHERE id = ?").run(id);
  return info.changes > 0;
}
