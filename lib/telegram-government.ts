import { supabaseAdmin } from "@/lib/supabase-admin";
import { sendTelegramMessage } from "@/lib/telegram";

const HELP = [
  "🏛 ГОСУДАРСТВЕННОЕ УПРАВЛЕНИЕ",
  "",
  "/gov_list — все должности",
  "/gov_people — действующие назначения",
  "",
  "➕ Создание:",
  "/gov_create Название | Описание",
  "",
  "🔎 Поиск:",
  "/gov_find НОМЕР_ГРАЖДАНИНА",
  "",
  "📌 Назначение:",
  "/gov_appoint НОМЕР head ID_ДОЛЖНОСТИ",
  "/gov_appoint НОМЕР assistant ID_ДОЛЖНОСТИ",
  "",
  "✖ Завершение:",
  "/gov_end ID_НАЗНАЧЕНИЯ",
  "",
  "head — руководитель",
  "assistant — помощник",
  "",
  "Ничего. Но стабильно."
].join("\n");

async function findCitizen(number: string) {
  const cleanNumber = number.trim();

  const first = await supabaseAdmin
    .from("citizens")
    .select("*")
    .eq("citizen_number", cleanNumber)
    .maybeSingle();

  if (first.error) throw first.error;
  if (first.data) return first.data;

  const second = await supabaseAdmin
    .from("citizens")
    .select("*")
    .eq("application_number", cleanNumber)
    .maybeSingle();

  if (second.error) throw second.error;

  return second.data;
}

async function listPositions() {
  const { data: positions, error } = await supabaseAdmin
    .from("government_positions")
    .select("*")
    .order("created_at", { ascending: true });

  if (error) throw error;

  const { data: appointments, error: appointmentError } =
    await supabaseAdmin
      .from("government_appointments")
      .select("*")
      .eq("status", "active");

  if (appointmentError) throw appointmentError;

  if (!positions?.length) {
    return "📋 Должностей пока нет.";
  }

  return [
    "🏛 ДОЛЖНОСТИ НИЧЕГОНИИ",
    "",
    ...positions.map((position, index) => {
      const current = (appointments || []).filter(
        (item) => item.position_id === position.id
      );

      const head = current.find(
        (item) => item.role === "head"
      );

      const assistants = current.filter(
        (item) => item.role === "assistant"
      );

      return [
        `${index + 1}. ${position.title}`,
        position.description
          ? `Описание: ${position.description}`
          : "",
        `👑 Руководитель: ${head?.citizen_name || "Не назначен"}`,
        `👥 Помощников: ${assistants.length}`,
        `ID: ${position.id}`,
        ""
      ].filter(Boolean).join("\n");
    })
  ].join("\n");
}

async function listAppointments() {
  const { data: appointments, error } = await supabaseAdmin
    .from("government_appointments")
    .select("*")
    .eq("status", "active")
    .order("appointed_at", { ascending: false });

  if (error) throw error;

  if (!appointments?.length) {
    return "📋 Действующих назначений пока нет.";
  }

  const { data: positions, error: positionError } =
    await supabaseAdmin
      .from("government_positions")
      .select("id, title");

  if (positionError) throw positionError;

  return [
    "👥 ДЕЙСТВУЮЩИЕ НАЗНАЧЕНИЯ",
    "",
    ...appointments.map((item, index) => {
      const position = positions?.find(
        (position) => position.id === item.position_id
      );

      return [
        `${index + 1}. ${item.citizen_name}`,
        `🏛 ${position?.title || "Неизвестная должность"}`,
        `📌 ${item.role === "head" ? "Руководитель" : "Помощник"}`,
        `🪪 ${item.citizen_number}`,
        `📅 ${new Date(item.appointed_at).toLocaleDateString("ru-RU")}`,
        `ID назначения: ${item.id}`,
        ""
      ].join("\n");
    })
  ].join("\n");
}

async function createPosition(args: string) {
  const [rawTitle, ...descriptionParts] = args.split("|");

  const title = rawTitle?.trim();
  const description = descriptionParts.join("|").trim();

  if (!title) {
    return [
      "Введите название должности.",
      "",
      "Пример:",
      "/gov_create Министр культуры | Отвечает за культурные проекты"
    ].join("\n");
  }

  const { data, error } = await supabaseAdmin
    .from("government_positions")
    .insert({
      title,
      description: description || null
    })
    .select()
    .single();

  if (error) throw error;

  return [
    "✅ ДОЛЖНОСТЬ СОЗДАНА",
    "",
    `🏛 ${data.title}`,
    `📝 ${data.description || "Без описания"}`,
    "",
    `ID: ${data.id}`
  ].join("\n");
}

async function lookupCitizen(number: string) {
  if (!number.trim()) {
    return "Пример: /gov_find ПС-1";
  }

  const citizen = await findCitizen(number);

  if (!citizen) {
    return "❌ Гражданин не найден.";
  }

  const { data: appointments, error } =
    await supabaseAdmin
      .from("government_appointments")
      .select("*")
      .eq("citizen_number", citizen.citizen_number)
      .eq("status", "active");

  if (error) throw error;

  const { data: positions, error: positionError } =
    await supabaseAdmin
      .from("government_positions")
      .select("id, title");

  if (positionError) throw positionError;

  const current = (appointments || []).map((item) => {
    const position = positions?.find(
      (position) => position.id === item.position_id
    );

    return `• ${position?.title || "Должность"} — ${
      item.role === "head" ? "руководитель" : "помощник"
    }`;
  });

  return [
    "🔎 ГРАЖДАНИН НАЙДЕН",
    "",
    `👤 ФИО: ${citizen.full_name}`,
    `🪪 Номер гражданина: ${citizen.citizen_number}`,
    `🌍 Страна: ${citizen.country || "Не указана"}`,
    "",
    "Государственные должности:",
    current.length ? current.join("\n") : "Пока нет"
  ].join("\n");
}

async function appointCitizen(args: string) {
  const [number, role, positionId] = args.trim().split(/\s+/);

  if (
    !number ||
    !positionId ||
    !["head", "assistant"].includes(role)
  ) {
    return [
      "Некорректный формат.",
      "",
      "Пример:",
      "/gov_appoint ПС-1 head ID_ДОЛЖНОСТИ",
      "",
      "Скопируйте ID из команды /gov_list."
    ].join("\n");
  }

  const citizen = await findCitizen(number);

  if (!citizen) {
    return "❌ Гражданин не найден.";
  }

  const { data: position, error: positionError } =
    await supabaseAdmin
      .from("government_positions")
      .select("*")
      .eq("id", positionId)
      .maybeSingle();

  if (positionError) throw positionError;

  if (!position) {
    return "❌ Должность не найдена. Проверьте её ID.";
  }

  // Проверяем повторное назначение
  const { data: existing, error: existingError } =
    await supabaseAdmin
      .from("government_appointments")
      .select("*")
      .eq("position_id", positionId)
      .eq("citizen_number", citizen.citizen_number)
      .eq("status", "active")
      .maybeSingle();

  if (existingError) throw existingError;

  if (existing) {
    return [
      "⚠️ Гражданин уже назначен на эту должность.",
      "",
      `👤 ${citizen.full_name}`,
      `🏛 ${position.title}`
    ].join("\n");
  }

  // При назначении руководителя прекращаем
  // полномочия предыдущего руководителя.
  if (role === "head") {
    const { error: endError } = await supabaseAdmin
      .from("government_appointments")
      .update({
        status: "ended",
        ended_at: new Date().toISOString()
      })
      .eq("position_id", positionId)
      .eq("role", "head")
      .eq("status", "active");

    if (endError) throw endError;
  }

  const { data: appointment, error } =
    await supabaseAdmin
      .from("government_appointments")
      .insert({
        position_id: positionId,
        citizen_number: citizen.citizen_number,
        citizen_name: citizen.full_name,
        role,
        status: "active"
      })
      .select()
      .single();

  if (error) throw error;

  return [
    "🎉 НАЗНАЧЕНИЕ УСПЕШНО",
    "",
    `👤 Гражданин: ${citizen.full_name}`,
    `🪪 Номер: ${citizen.citizen_number}`,
    `🏛 Должность: ${position.title}`,
    `📌 Роль: ${role === "head" ? "Руководитель" : "Помощник"}`,
    "",
    `📅 ${new Date(appointment.appointed_at).toLocaleDateString("ru-RU")}`,
    "",
    "Назначение записано в государственный реестр.",
    "Оно будет доступно в паспорте гражданина.",
    "",
    `ID назначения: ${appointment.id}`,
    "",
    "Ничего. Но стабильно."
  ].join("\n");
}

async function endAppointment(id: string) {
  if (!id.trim()) {
    return [
      "Укажите ID назначения.",
      "",
      "Получить его можно через /gov_people."
    ].join("\n");
  }

  const { data: appointment, error: findError } =
    await supabaseAdmin
      .from("government_appointments")
      .select("*")
      .eq("id", id.trim())
      .eq("status", "active")
      .maybeSingle();

  if (findError) throw findError;

  if (!appointment) {
    return "❌ Действующее назначение не найдено.";
  }

  const { data: position, error: positionError } =
    await supabaseAdmin
      .from("government_positions")
      .select("title")
      .eq("id", appointment.position_id)
      .maybeSingle();

  if (positionError) throw positionError;

  const { data: updated, error } =
    await supabaseAdmin
      .from("government_appointments")
      .update({
        status: "ended",
        ended_at: new Date().toISOString()
      })
      .eq("id", appointment.id)
      .eq("status", "active")
      .select()
      .maybeSingle();

  if (error) throw error;

  if (!updated) {
    return "Это назначение уже было завершено.";
  }

  return [
    "📕 ПОЛНОМОЧИЯ ПРЕКРАЩЕНЫ",
    "",
    `👤 ${appointment.citizen_name}`,
    `🏛 ${position?.title || "Государственная должность"}`,
    `📌 ${appointment.role === "head" ? "Руководитель" : "Помощник"}`,
    "",
    "Назначение сохранено в истории,",
    "но больше не является действующим."
  ].join("\n");
}

export async function handleGovernmentCommand(
  text: string
): Promise<boolean> {
  const [rawCommand, ...argsParts] = text.trim().split(/\s+/);

  const command = rawCommand
    .split("@")[0]
    .toLowerCase();

  const args = argsParts.join(" ");

  const commands = [
    "/government",
    "/gov_list",
    "/gov_people",
    "/gov_create",
    "/gov_find",
    "/gov_appoint",
    "/gov_end"
  ];

  if (!commands.includes(command)) {
    return false;
  }

  try {
    let result = "";

    switch (command) {
      case "/government":
        result = HELP;
        break;

      case "/gov_list":
        result = await listPositions();
        break;

      case "/gov_people":
        result = await listAppointments();
        break;

      case "/gov_create":
        result = await createPosition(args);
        break;

      case "/gov_find":
        result = await lookupCitizen(args);
        break;

      case "/gov_appoint":
        result = await appointCitizen(args);
        break;

      case "/gov_end":
        result = await endAppointment(args);
        break;
    }

    // Telegram ограничивает длину одного сообщения.
    // Разбиваем длинные ответы на безопасные части.
    const chunks: string[] = [];
    let remaining = result;

    while (remaining.length > 3500) {
      let cut = remaining.lastIndexOf("\n", 3500);

      if (cut < 1) cut = 3500;

      chunks.push(remaining.slice(0, cut));
      remaining = remaining.slice(cut).trimStart();
    }

    if (remaining) chunks.push(remaining);

    for (const chunk of chunks) {
      await sendTelegramMessage(chunk);
    }
  } catch (error) {
    console.error("TELEGRAM GOVERNMENT ERROR:", error);

    await sendTelegramMessage(
      [
        "❌ Не удалось выполнить операцию.",
        "",
        "Проверьте номер гражданина и ID должности.",
        "Если ошибка повторяется, проверьте терминал сервера."
      ].join("\n")
    );
  }

  return true;
}