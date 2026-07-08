import { NextRequest, NextResponse } from "next/server";
import { getWork, updateWork, deleteWork } from "@/lib/db";
import { isAuthenticated } from "@/lib/auth";
import { parseWorkForm } from "@/lib/formHandler";

export const runtime = "nodejs";

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const work = getWork(Number(params.id));
  if (!work) return NextResponse.json({ error: "未找到" }, { status: 404 });
  return NextResponse.json({ work });
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  if (!isAuthenticated()) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }
  try {
    const form = await req.formData();
    const input = await parseWorkForm(form);
    const work = updateWork(Number(params.id), input);
    if (!work) return NextResponse.json({ error: "未找到" }, { status: 404 });
    return NextResponse.json({ work });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "更新失败";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  if (!isAuthenticated()) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }
  const ok = deleteWork(Number(params.id));
  if (!ok) return NextResponse.json({ error: "未找到" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
