import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

function isAdmin(request: NextRequest) {
  const adminCookie = request.cookies.get("admin_auth")?.value;
  return Boolean(process.env.ADMIN_SESSION_SECRET) && adminCookie === process.env.ADMIN_SESSION_SECRET;
}

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, context: Context) {
  if (!isAdmin(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const body = await request.json().catch(() => null);
  const status = body?.status;

  if (!id || !["draft", "published"].includes(status)) {
    return NextResponse.json({ error: "Некорректный статус указа." }, { status: 400 });
  }

  const now = new Date().toISOString();
  const { data, error } = await supabaseAdmin
    .from("decrees")
    .update({
      status,
      updated_at: now,
      published_at: status === "published" ? now : null,
    })
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    console.error("ADMIN DECREE STATUS ERROR:", error);
    return NextResponse.json({ error: "Не удалось изменить статус указа." }, { status: 500 });
  }

  const { error: logError } = await supabaseAdmin.from("admin_logs").insert([{
    action: `${status === "published" ? "Опубликован" : "Снят с публикации"} указ № ${data.decree_number}`,
    application_number: `УКАЗ-${data.decree_number}`,
    full_name: "Архив указов",
  }]);
  if (logError) console.error("ADMIN DECREE LOG ERROR:", logError);

  return NextResponse.json({ ok: true, decree: data });
}

export async function DELETE(request: NextRequest, context: Context) {
  if (!isAdmin(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  if (!id) return NextResponse.json({ error: "Не указан ID указа." }, { status: 400 });

  const { data: decree, error: findError } = await supabaseAdmin
    .from("decrees")
    .select("decree_number")
    .eq("id", id)
    .single();

  if (findError || !decree) {
    return NextResponse.json({ error: "Указ не найден." }, { status: 404 });
  }

  const { error } = await supabaseAdmin.from("decrees").delete().eq("id", id);
  if (error) {
    console.error("ADMIN DECREE DELETE ERROR:", error);
    return NextResponse.json({ error: "Не удалось удалить указ." }, { status: 500 });
  }

  const { error: logError } = await supabaseAdmin.from("admin_logs").insert([{
    action: `Удалён указ № ${decree.decree_number}`,
    application_number: `УКАЗ-${decree.decree_number}`,
    full_name: "Архив указов",
  }]);
  if (logError) console.error("ADMIN DECREE LOG ERROR:", logError);

  return NextResponse.json({ ok: true });
}
