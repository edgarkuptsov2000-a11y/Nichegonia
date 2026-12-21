import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

function isAdmin(request: NextRequest) {
  const adminCookie = request.cookies.get("admin_auth")?.value;
  return Boolean(process.env.ADMIN_SESSION_SECRET) && adminCookie === process.env.ADMIN_SESSION_SECRET;
}

export async function GET(request: NextRequest) {
  if (!isAdmin(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data, error } = await supabaseAdmin
    .from("decrees")
    .select("*")
    .order("decree_number", { ascending: true });

  if (error) {
    console.error("ADMIN DECREES FETCH ERROR:", error);
    return NextResponse.json({ error: "Не удалось загрузить указы. Проверь таблицу decrees в Supabase." }, { status: 500 });
  }

  return NextResponse.json({ decrees: data || [] });
}

export async function POST(request: NextRequest) {
  if (!isAdmin(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const decree_number = String(body?.decree_number || "").trim();
  const title = String(body?.title || "").trim();
  const category = String(body?.category || "").trim() || null;
  const intro = String(body?.intro || "").trim() || null;
  const content = String(body?.content || "").trim();
  const status = body?.status === "published" ? "published" : "draft";
  const id = body?.id ? String(body.id) : null;

  if (!decree_number || !title || !content) {
    return NextResponse.json({ error: "Номер, название и текст указа обязательны." }, { status: 400 });
  }
  if (decree_number.length > 30 || title.length > 300 || content.length > 50000) {
    return NextResponse.json({ error: "Проверь длину полей документа." }, { status: 400 });
  }

  const now = new Date().toISOString();
  const values: Record<string, unknown> = {
    decree_number, title, category, intro, content, status,
    updated_at: now,
    published_at: status === "published" ? now : null,
  };

  let query;
  if (id) {
    query = supabaseAdmin.from("decrees").update(values).eq("id", id).select("*").single();
  } else {
    query = supabaseAdmin.from("decrees").insert([{ ...values, created_by: "welqw" }]).select("*").single();
  }

  const { data, error } = await query;
  if (error) {
    console.error("ADMIN DECREE SAVE ERROR:", error);
    const message = error.code === "23505"
      ? "Указ с таким номером уже существует."
      : "Не удалось сохранить указ.";
    return NextResponse.json({ error: message }, { status: error.code === "23505" ? 409 : 500 });
  }

  // Keep the existing admin log schema; no application-specific fields are required.
  const logAction = `${id ? "Изменён" : "Создан"} указ № ${decree_number}`;
  const { error: logError } = await supabaseAdmin.from("admin_logs").insert([{
    action: logAction,
    application_number: `УКАЗ-${decree_number}`,
    full_name: "Архив указов",
  }]);
  if (logError) console.error("ADMIN DECREE LOG ERROR:", logError);

  return NextResponse.json({ ok: true, decree: data });
}
