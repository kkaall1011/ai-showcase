import { NextRequest, NextResponse } from "next/server";
import { createWork, listWorks } from "@/lib/db";
import { isAuthenticated } from "@/lib/auth";
import { parseWorkForm } from "@/lib/formHandler";
import { Category } from "@/lib/types";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const category = req.nextUrl.searchParams.get("category") as Category | null;
  const works = listWorks(category || undefined);
  return NextResponse.json({ works });
}

export async function POST(req: NextRequest) {
  if (!isAuthenticated()) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }
  try {
    const form = await req.formData();
    const input = await parseWorkForm(form);
    const work = createWork(input);
    return NextResponse.json({ work });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "创建失败";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
