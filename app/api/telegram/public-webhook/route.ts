
import { createHash } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export const runtime = "nodejs";

const BOT_TOKEN = process.env.TELEGRAM_PUBLIC_BOT_TOKEN;
const WEBHOOK_SECRET = process.env.TELEGRAM_PUBLIC_WEBHOOK_SECRET;

type TelegramMessage = {
  text?: string;
  chat?: {
    id: number;
    type?: string;
  };
  from?: {
    id: number;
    username?: string;
  };
};

type TelegramUpdate = {
  message?: TelegramMessage;
};

async function sendPublicTelegramMessage(
  chatId: number,
  text: string
) {
  if (!BOT_TOKEN) {
    throw new Error("TELEGRAM_PUBLIC_BOT_TOKEN is missing");
  }

  const response = await fetch(
    `https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        disable_web_page_preview: true,
      }),
    }
  );

  const result = await response.json().catch(() => null);

  if (!response.ok || !result?.ok) {
    throw new Error("Telegram sendMessage failed");
  }
}

function isValidTelegramRequest(request: NextRequest) {
  const received = request.headers.get(
    "x-telegram-bot-api-secret-token"
  );

  return Boolean(
    WEBHOOK_SECRET &&
    received &&
    received === WEBHOOK_SECRET
  );
}

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: "Nichegonia public Telegram webhook",
  });
}

export async function POST(request: NextRequest) {
  if (!WEBHOOK_SECRET || !BOT_TOKEN) {
    console.error("Telegram public bot environment is missing");

    return NextResponse.json(
      { error: "Telegram bot is not configured" },
      { status: 500 }
    );
  }

  if (!isValidTelegramRequest(request)) {
    return NextResponse.json(
      { ok: false },
      { status: 401 }
    );
  }

  let update: TelegramUpdate;

  try {
    update = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON" },
      { status: 400 }
    );
  }

  const message = update.message;
  const chat = message?.chat;
  const from = message?.from;
  const messageText = message?.text?.trim();

  if (
    !message ||
    !chat ||
    !from ||
    !messageText ||
    chat.type !== "private"
  ) {
    return NextResponse.json({ ok: true });
  }

  try {
    // START — приветствие или привязка заявки.
    if (messageText.startsWith("/start")) {
      const token = messageText.split(/\s+/, 2)[1];

      if (token) {
        const tokenHash = createHash("sha256")
          .update(token)
          .digest("hex");

        const { data, error } = await supabaseAdmin.rpc(
          "consume_telegram_link_token",
          {
            p_token_hash: tokenHash,
            p_telegram_user_id: String(from.id),
            p_telegram_chat_id: String(chat.id),
            p_telegram_username: from.username ?? null,
          }
        );

        if (error) throw error;

        const result = Array.isArray(data)
          ? data[0]?.result
          : data?.result;

        if (result === "linked") {
          await sendPublicTelegramMessage(
            chat.id,
            [
              "Отлично! Telegram успешно привязан к вашей заявке.",
              "",
              "Теперь сюда будут приходить уведомления об изменении её статуса.",
              "",
              "Ничего. Но стабильно.",
            ].join("\n")
          );
        } else if (result === "application_already_linked") {
          await sendPublicTelegramMessage(
            chat.id,
            "К этой заявке уже привязан другой Telegram-аккаунт."
          );
        } else if (result === "telegram_already_linked") {
          await sendPublicTelegramMessage(
            chat.id,
            "Этот Telegram-аккаунт уже привязан к другой заявке."
          );
        } else {
          await sendPublicTelegramMessage(
            chat.id,
            [
              "Ссылка недействительна или срок её действия истёк.",
              "",
              "Вернитесь в личный кабинет Ничегонии и создайте новую ссылку.",
            ].join("\n")
          );
        }
      } else {
        await sendPublicTelegramMessage(
          chat.id,
          [
            "Добро пожаловать в Ничегонию!",
            "",
            "Я бот уведомлений Ничегонии.",
            "",
            "Чтобы получать сообщения об изменении статуса заявки, привяжите Telegram в личном кабинете на сайте.",
            "",
            "Ничего. Но стабильно.",
          ].join("\n")
        );
      }

      return NextResponse.json({ ok: true });
    }

    // HELP — инструкция.
    if (messageText === "/help") {
      await sendPublicTelegramMessage(
        chat.id,
        [
          "Справка по боту Ничегонии",
          "",
          "1. Откройте личный кабинет на сайте.",
          "2. Нажмите «Подключить Telegram».",
          "3. Перейдите по ссылке и нажмите Start.",
          "",
          "Ссылка действует 10 минут и используется один раз.",
          "",
          "/status — проверить привязку.",
        ].join("\n")
      );

      return NextResponse.json({ ok: true });
    }

    // STATUS — проверка существующей привязки.
    if (messageText === "/status") {
      const { data, error } = await supabaseAdmin
        .from("application_telegram_links")
        .select("application_id")
        .eq("telegram_user_id", String(from.id))
        .maybeSingle();

      if (error) throw error;

      await sendPublicTelegramMessage(
        chat.id,
        data
          ? "Ваш Telegram успешно привязан к заявке. Уведомления будут приходить сюда."
          : "Telegram пока не привязан. Откройте личный кабинет Ничегонии и нажмите «Подключить Telegram»."
      );

      return NextResponse.json({ ok: true });
    }

    await sendPublicTelegramMessage(
      chat.id,
      "Неизвестная команда. Используйте /help."
    );

  } catch (error) {
    console.error("PUBLIC TELEGRAM WEBHOOK ERROR:", error);
  }

  return NextResponse.json({ ok: true });
}
