
import { NextRequest, NextResponse } from "next/server";
import { createHash, randomBytes } from "node:crypto";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export const runtime = "nodejs";

const BOT_USERNAME = process.env.TELEGRAM_PUBLIC_BOT_USERNAME;

export async function POST(request: NextRequest) {
  try {
    if (!BOT_USERNAME) {
      return NextResponse.json(
        { error: "Telegram bot username не настроен." },
        { status: 500 }
      );
    }

    let body: {
      applicationNumber?: string;
      accessCode?: string;
    };

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Некорректный запрос." },
        { status: 400 }
      );
    }

    const applicationNumber = String(
      body.applicationNumber ?? ""
    ).trim();

    const accessCode = String(body.accessCode ?? "").trim();

    if (!applicationNumber || !accessCode) {
      return NextResponse.json(
        { error: "Укажите номер заявки и код доступа." },
        { status: 400 }
      );
    }

    // Проверяем заявку на сервере через service role.
    const { data: application, error } = await supabaseAdmin
      .from("applications")
      .select("id, application_number")
      .eq("application_number", applicationNumber)
      .eq("access_code", accessCode)
      .maybeSingle();

    if (error) throw error;

    if (!application) {
      return NextResponse.json(
        { error: "Неверный номер заявки или код доступа." },
        { status: 401 }
      );
    }

    // Проверяем, не привязан ли Telegram уже.
    const { data: existingLink, error: linkError } =
      await supabaseAdmin
        .from("application_telegram_links")
        .select("id")
        .eq("application_id", application.id)
        .maybeSingle();

    if (linkError) throw linkError;

    if (existingLink) {
      return NextResponse.json({ linked: true });
    }

    // Создаём криптографически случайный одноразовый токен.
    const token = randomBytes(32).toString("base64url");

    // В базе храним только его SHA-256 хеш.
    const tokenHash = createHash("sha256")
      .update(token)
      .digest("hex");

    // Ссылка будет действовать 10 минут.
    const expiresAt = new Date(
      Date.now() + 10 * 60 * 1000
    ).toISOString();

    const { error: insertError } = await supabaseAdmin
      .from("telegram_link_tokens")
      .insert({
        application_id: application.id,
        token_hash: tokenHash,
        expires_at: expiresAt,
      });

    if (insertError) throw insertError;

    const username = BOT_USERNAME.replace(/^@/, "");

    const telegramUrl =
      `https://t.me/${username}?start=${token}`;

    return NextResponse.json({
      linked: false,
      telegramUrl,
    });

  } catch (error) {
    console.error("TELEGRAM LINK ERROR:", error);

    return NextResponse.json(
      { error: "Не удалось создать ссылку. Попробуйте позже." },
      { status: 500 }
    );
  }
}
