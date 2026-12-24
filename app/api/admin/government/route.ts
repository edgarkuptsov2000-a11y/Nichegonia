
import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const runtime = "nodejs";

function isAdmin(request: NextRequest) {
  const adminCookie = request.cookies.get("admin_auth")?.value;
  return !!adminCookie && adminCookie === process.env.ADMIN_SESSION_SECRET;
}

function unauthorized() {
  return NextResponse.json({ error: "Нет доступа." }, { status: 401 });
}

function badRequest(message: string) {
  return NextResponse.json({ error: message }, { status: 400 });
}

// Получение должностей и истории назначений
export async function GET(request: NextRequest) {
  if (!isAdmin(request)) return unauthorized();

  const citizenNumber = request.nextUrl.searchParams.get("citizen_number");

  const { data: positions, error: positionsError } = await supabaseAdmin
    .from("government_positions")
    .select("*")
    .order("created_at", { ascending: false });

  if (positionsError) {
    console.error("GOVERNMENT POSITIONS ERROR:", positionsError);
    return NextResponse.json(
      { error: "Не удалось загрузить должности." },
      { status: 500 }
    );
  }

  let appointmentsQuery = supabaseAdmin
    .from("government_appointments")
    .select("*")
    .order("appointed_at", { ascending: false });

  if (citizenNumber) {
    appointmentsQuery = appointmentsQuery.eq("citizen_number", citizenNumber);
  }

  const { data: appointments, error: appointmentsError } =
    await appointmentsQuery;

  if (appointmentsError) {
    console.error("GOVERNMENT APPOINTMENTS ERROR:", appointmentsError);
    return NextResponse.json(
      { error: "Не удалось загрузить назначения." },
      { status: 500 }
    );
  }

  const positionMap = new Map(
    (positions || []).map((position) => [position.id, position])
  );

  const enrichedAppointments = (appointments || []).map((appointment) => ({
    ...appointment,
    position: positionMap.get(appointment.position_id) || null,
  }));

  return NextResponse.json({
    positions: positions || [],
    appointments: enrichedAppointments,
  });
}

// Создание должности или назначение гражданина
export async function POST(request: NextRequest) {
  if (!isAdmin(request)) return unauthorized();

  const body = await request.json().catch(() => null);

  if (!body || typeof body !== "object") {
    return badRequest("Некорректные данные запроса.");
  }


  // Поиск гражданина по номеру паспорта
  if (body.action === "lookup_citizen") {
    const number = String(body.citizen_number || "").trim();

    if (!number) {
      return badRequest("Введите номер паспорта.");
    }

    let result = await supabaseAdmin
      .from("citizens")
      .select("*")
      .eq("citizen_number", number)
      .maybeSingle();

    if (!result.data && !result.error) {
      result = await supabaseAdmin
        .from("citizens")
        .select("*")
        .eq("application_number", number)
        .maybeSingle();
    }

    if (result.error) {
      console.error("CITIZEN LOOKUP ERROR:", result.error);
      return NextResponse.json(
        { error: "Не удалось проверить гражданина." },
        { status: 500 }
      );
    }

    if (!result.data) {
      return NextResponse.json(
        { error: "Гражданин с таким номером не найден." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      ok: true,
      citizen: {
        full_name: result.data.full_name,
        citizen_number:
          result.data.citizen_number || result.data.application_number,
      },
    });
  }


  // Создание новой должности
  if (body.action === "create_position") {
    const title = String(body.title || "").trim();
    const description = String(body.description || "").trim() || null;

    if (!title) {
      return badRequest("Укажите название должности.");
    }

    const { data, error } = await supabaseAdmin
      .from("government_positions")
      .insert({ title, description })
      .select()
      .single();

    if (error) {
      console.error("GOVERNMENT POSITION CREATE ERROR:", error);
      return NextResponse.json(
        { error: "Не удалось создать должность." },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true, position: data });
  }

  // Назначение гражданина
  if (body.action === "appoint") {
    const positionId = String(body.position_id || "").trim();
    const citizenNumber = String(body.citizen_number || "").trim();
    const role = body.role;

    if (!positionId || !citizenNumber) {
      return badRequest("Укажите должность и номер паспорта гражданина.");
    }

    if (role !== "head" && role !== "assistant") {
      return badRequest("Выберите руководителя или заместителя.");
    }

    const { data: position, error: positionError } = await supabaseAdmin
      .from("government_positions")
      .select("id, title")
      .eq("id", positionId)
      .maybeSingle();

    if (positionError || !position) {
      return NextResponse.json(
        { error: "Такая должность не найдена." },
        { status: 404 }
      );
    }

    // Ищем гражданина сначала по номеру паспорта
    let citizenQuery = await supabaseAdmin
      .from("citizens")
      .select("*")
      .eq("citizen_number", citizenNumber)
      .maybeSingle();

    // Если не нашли — проверяем номер заявления
    if (!citizenQuery.data && !citizenQuery.error) {
      citizenQuery = await supabaseAdmin
        .from("citizens")
        .select("*")
        .eq("application_number", citizenNumber)
        .maybeSingle();
    }

    if (citizenQuery.error) {
      console.error("GOVERNMENT CITIZEN LOOKUP ERROR:", citizenQuery.error);
      return NextResponse.json(
        { error: "Не удалось проверить данные гражданина." },
        { status: 500 }
      );
    }

    const citizen = citizenQuery.data;

    if (!citizen) {
      return NextResponse.json(
        { error: "Гражданин с таким номером не найден." },
        { status: 404 }
      );
    }

    const canonicalNumber = String(
      citizen.citizen_number || citizen.application_number || ""
    ).trim();

    const citizenName = String(citizen.full_name || "").trim();

    if (!canonicalNumber || !citizenName) {
      return NextResponse.json(
        { error: "В записи гражданина отсутствует номер или ФИО." },
        { status: 400 }
      );
    }

    // Проверяем, не назначен ли этот гражданин уже на эту должность
    const { data: existingAppointment, error: existingError } =
      await supabaseAdmin
        .from("government_appointments")
        .select("id")
        .eq("position_id", positionId)
        .eq("citizen_number", canonicalNumber)
        .eq("status", "active")
        .maybeSingle();

    if (existingError) {
      console.error("GOVERNMENT APPOINTMENT CHECK ERROR:", existingError);
      return NextResponse.json(
        { error: "Не удалось проверить существующее назначение." },
        { status: 500 }
      );
    }

    if (existingAppointment) {
      return NextResponse.json(
        { error: "Этот гражданин уже занимает должность." },
        { status: 409 }
      );
    }

    // У должности может быть только один действующий руководитель.
    // При назначении нового руководителя прежний переводится в историю.
    if (role === "head") {
      const { error: endHeadError } = await supabaseAdmin
        .from("government_appointments")
        .update({
          status: "ended",
          ended_at: new Date().toISOString(),
        })
        .eq("position_id", positionId)
        .eq("role", "head")
        .eq("status", "active");

      if (endHeadError) {
        console.error("GOVERNMENT OLD HEAD UPDATE ERROR:", endHeadError);
        return NextResponse.json(
          { error: "Не удалось завершить предыдущее назначение руководителя." },
          { status: 500 }
        );
      }
    }

    const { data, error } = await supabaseAdmin
      .from("government_appointments")
      .insert({
        position_id: positionId,
        citizen_number: canonicalNumber,
        citizen_name: citizenName,
        role,
        status: "active",
      })
      .select()
      .single();

    if (error) {
      console.error("GOVERNMENT APPOINTMENT CREATE ERROR:", error);
      return NextResponse.json(
        {
          error:
            error.code === "23505"
              ? "У этой должности уже есть руководитель."
              : "Не удалось назначить гражданина.",
        },
        { status: error.code === "23505" ? 409 : 500 }
      );
    }

    return NextResponse.json({
      ok: true,
      appointment: {
        ...data,
        position,
      },
      citizen: {
        full_name: citizenName,
        citizen_number: canonicalNumber,
      },
    });
  }

  return badRequest("Неизвестное действие.");
}

// Завершение назначения
export async function PATCH(request: NextRequest) {
  if (!isAdmin(request)) return unauthorized();

  const body = await request.json().catch(() => null);
  const appointmentId = String(body?.appointment_id || "").trim();

  if (!appointmentId) {
    return badRequest("Не указан ID назначения.");
  }

  const { data, error } = await supabaseAdmin
    .from("government_appointments")
    .update({
      status: "ended",
      ended_at: new Date().toISOString(),
    })
    .eq("id", appointmentId)
    .eq("status", "active")
    .select()
    .maybeSingle();

  if (error) {
    console.error("GOVERNMENT APPOINTMENT END ERROR:", error);
    return NextResponse.json(
      { error: "Не удалось завершить назначение." },
      { status: 500 }
    );
  }

  if (!data) {
    return NextResponse.json(
      { error: "Активное назначение не найдено." },
      { status: 404 }
    );
  }

  return NextResponse.json({ ok: true, appointment: data });
}
