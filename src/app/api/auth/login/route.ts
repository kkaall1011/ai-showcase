import { NextRequest, NextResponse } from "next/server";
import { checkPassword, createSession } from "@/lib/auth";

export async function POST(req: NextRequest) {
  let password = "";
  const contentType = req.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    const body = await req.json().catch(() => ({}));
    password = typeof body.password === "string" ? body.password : "";
  } else {
    const form = await req.formData();
    const p = form.get("password");
    password = typeof p === "string" ? p : "";
  }

  if (!checkPassword(password)) {
    return NextResponse.json({ error: "密码错误" }, { status: 401 });
  }
  createSession();
  return NextResponse.json({ ok: true });
}
