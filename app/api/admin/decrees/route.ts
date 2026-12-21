
import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const runtime = "nodejs";

function isAdmin(request: NextRequest) {
  const adminCookie = request.cookies.get("admin_auth")?.value;
  return !!adminCookie && adminCookie === process.env.ADMIN_SESSION_SECRET;
}

function unauthorized() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

export async function GET(request: NextRequest) {
  if (!isAdmin(request)) return unauthorized();

  const { data, error } = await supabaseAdmin
    .from("decrees")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("DECREES FETCH ERROR:", error);
    return NextResponse.json({ error: "Не удалось загрузить указы." }, { status: 500 });
  }

  return NextResponse.json({ decrees: data || [] });
}

export async function POST(request: NextRequest) {
  if (!isAdmin(request)) return unauthorized();

  const body = await request.json().catch(() => null);

  const decree_number = String(body?.decree_number || "").trim();
  const title = String(body?.title || "").trim();
  const content = String(body?.content || "").trim();
  const category = String(body?.category || "").trim() || null;
  const intro = String(body?.intro || "").trim() || null;
  const status = body?.status === "published" ? "published" : "draft";

  if (!decree_number || !title || !content) {
    return NextResponse.json(
      { error: "Заполните номер, название и полный текст указа." },
      { status: 400 }
    );
  }

  const { data, error } = await supabaseAdmin
    .from("decrees")
    .insert({
      decree_number,
      title,
      category,
      intro,
      content,
      status,
      published_at: status === "published" ? new Date().toISOString() : null,
    })
    .select()
    .single();

  if (error) {
    console.error("DECREE CREATE ERROR:", error);

    return NextResponse.json(
      { error: error.code === "23505"
        ? "Указ с таким номером уже существует."
        : "Не удалось создать указ." },
      { status: error.code === "23505" ? 409 : 500 }
    );
  }

  return NextResponse.json({ ok: true, decree: data });
}

export async function PATCH(request: NextRequest) {
  if (!isAdmin(request)) return unauthorized();

  const body = await request.json().catch(() => null);
  const id = String(body?.id || "").trim();

  if (!id) {
    return NextResponse.json({ error: "Не указан ID указа." }, { status: 400 });
  }

  const { data: existing, error: findError } = await supabaseAdmin
    .from("decrees")
    .select("id, published_at")
    .eq("id", id)
    .maybeSingle();

  if (findError || !existing) {
    return NextResponse.json({ error: "Указ не найден." }, { status: 404 });
  }

  const updates: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };

  if (body.decree_number !== undefined) {
    updates.decree_number = String(body.decree_number).trim();
  }
  if (body.title !== undefined) {
    updates.title = String(body.title).trim();
  }
  if (body.category !== undefined) {
    updates.category = String(body.category).trim() || null;
  }
  if (body.intro !== undefined) {
    updates.intro = String(body.intro).trim() || null;
  }
  if (body.content !== undefined) {
    updates.content = String(body.content).trim();
  }

  if (body.status !== undefined) {
    if (body.status !== "draft" && body.status !== "published") {
      return NextResponse.json({ error: "Некорректный статус." }, { status: 400 });
    }

    updates.status = body.status;
    updates.published_at =
      body.status === "published"
        ? existing.published_at || new Date().toISOString()
        : null;
  }

  if (
    updates.decree_number === "" ||
    updates.title === "" ||
    updates.content === ""
  ) {
    return NextResponse.json(
      { error: "Номер, название и текст указа не могут быть пустыми." },
      { status: 400 }
    );
  }

  const { data, error } = await supabaseAdmin
    .from("decrees")
    .update(updates)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    console.error("DECREE UPDATE ERROR:", error);

    return NextResponse.json(
      { error: error.code === "23505"
        ? "Указ с таким номером уже существует."
        : "Не удалось обновить указ." },
      { status: error.code === "23505" ? 409 : 500 }
    );
  }

  return NextResponse.json({ ok: true, decree: data });
}

export async function DELETE(request: NextRequest) {
  if (!isAdmin(request)) return unauthorized();

  const body = await request.json().catch(() => null);
  const id = String(body?.id || "").trim();

  if (!id) {
    return NextResponse.json({ error: "Не указан ID указа." }, { status: 400 });
  }

  const { error } = await supabaseAdmin
    .from("decrees")
    .delete()
    .eq("id", id);

  if (error) {
    console.error("DECREE DELETE ERROR:", error);
    return NextResponse.json({ error: "Не удалось удалить указ." }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
