
"use client";

import { useEffect, useState } from "react";

type Position = {
  id: string;
  title: string;
  description: string | null;
};

type Appointment = {
  id: string;
  position_id: string;
  citizen_number: string;
  citizen_name: string;
  role: "head" | "assistant";
  status: "active" | "ended";
  appointed_at: string;
  ended_at: string | null;
  position?: Position | null;
};

type Citizen = {
  full_name: string;
  citizen_number: string;
};

export default function GovernmentPanel() {
  const [positions, setPositions] = useState<Position[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const [positionId, setPositionId] = useState("");
  const [citizenNumber, setCitizenNumber] = useState("");
  const [role, setRole] = useState<"head" | "assistant">("head");

  const [citizen, setCitizen] = useState<Citizen | null>(null);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState("");

  const [filter, setFilter] = useState<"active" | "all">("active");

  async function loadData() {
    setLoading(true);

    try {
      const response = await fetch("/api/admin/government");
      const result = await response.json();

      if (!response.ok) {
        alert(result.error || "Не удалось загрузить реестр.");
        return;
      }

      setPositions(result.positions || []);
      setAppointments(result.appointments || []);
    } catch {
      alert("Ошибка соединения с сервером.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function createPosition(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!title.trim() || saving) return;

    setSaving(true);

    try {
      const response = await fetch("/api/admin/government", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "create_position",
          title,
          description,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        alert(result.error || "Не удалось создать должность.");
        return;
      }

      setTitle("");
      setDescription("");
      await loadData();
      alert("Должность создана.");
    } catch {
      alert("Ошибка соединения.");
    } finally {
      setSaving(false);
    }
  }

  async function findCitizen() {
    const number = citizenNumber.trim();

    setCitizen(null);
    setLookupError("");

    if (!number) {
      setLookupError("Введите номер паспорта гражданина.");
      return;
    }

    setLookupLoading(true);

    try {
      const response = await fetch("/api/admin/government", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "lookup_citizen",
          citizen_number: number,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        setLookupError(result.error || "Гражданин не найден.");
        return;
      }

      setCitizen(result.citizen);
    } catch {
      setLookupError("Не удалось проверить номер.");
    } finally {
      setLookupLoading(false);
    }
  }

  async function appointCitizen(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!citizen || !positionId || saving) return;

    setSaving(true);

    try {
      const response = await fetch("/api/admin/government", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "appoint",
          position_id: positionId,
          citizen_number: citizen.citizen_number,
          role,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        alert(result.error || "Не удалось назначить гражданина.");
        return;
      }

      setCitizenNumber("");
      setCitizen(null);
      setPositionId("");
      setRole("head");

      await loadData();
      alert("Назначение успешно оформлено.");
    } catch {
      alert("Ошибка соединения.");
    } finally {
      setSaving(false);
    }
  }

  async function endAppointment(appointment: Appointment) {
    if (
      !window.confirm(
        `Завершить назначение ${appointment.citizen_name} на должности «${appointment.position?.title || "Без названия"}»?`
      )
    ) {
      return;
    }

    const response = await fetch("/api/admin/government", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ appointment_id: appointment.id }),
    });

    const result = await response.json();

    if (!response.ok) {
      alert(result.error || "Не удалось завершить назначение.");
      return;
    }

    await loadData();
  }

  const activeAppointments = appointments.filter(
    (item) => item.status === "active"
  );

  const visibleAppointments =
    filter === "active" ? activeAppointments : appointments;

  const inputClass =
    "mt-2 w-full rounded-xl border border-[#E5E0D6] bg-white px-4 py-3 text-sm text-[#20231F] outline-none focus:border-[#B99A51]";

  const primaryButton =
    "rounded-xl bg-[#171918] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#303632] disabled:opacity-50";

  const secondaryButton =
    "rounded-xl border border-[#E5E0D6] bg-white px-4 py-3 text-sm font-semibold text-[#343832] hover:bg-[#F7F5F0]";

  return (
    <section className="space-y-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#E8E4DC] bg-white p-5">
          <p className="text-xs text-[#929087]">Всего должностей</p>
          <p className="mt-2 text-3xl font-bold">{positions.length}</p>
        </div>

        <div className="rounded-2xl border border-[#E8E4DC] bg-white p-5">
          <p className="text-xs text-[#929087]">Действующие назначения</p>
          <p className="mt-2 text-3xl font-bold">{activeAppointments.length}</p>
        </div>

        <div className="rounded-2xl border border-[#E8E4DC] bg-white p-5">
          <p className="text-xs text-[#929087]">Завершённые назначения</p>
          <p className="mt-2 text-3xl font-bold">
            {appointments.length - activeAppointments.length}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <div className="rounded-2xl border border-[#E8E4DC] bg-white p-5 md:p-6">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#A58A4C]">
            Реестр должностей
          </p>
          <h2 className="mt-2 text-lg font-bold">Создать должность</h2>
          <p className="mt-1 text-xs leading-5 text-[#929087]">
            Добавь новую должность в структуру правительства Ничегонии.
          </p>

          <form onSubmit={createPosition} className="mt-5 space-y-4">
            <label className="block text-xs font-semibold text-[#777970]">
              Название должности *
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Например, Министр культуры"
                className={inputClass}
              />
            </label>

            <label className="block text-xs font-semibold text-[#777970]">
              Описание
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Обязанности и сфера ответственности"
                className={inputClass}
              />
            </label>

            <button disabled={saving} className={primaryButton}>
              {saving ? "Сохранение..." : "Создать должность"}
            </button>
          </form>

          <div className="mt-7 border-t border-[#F0EEE8] pt-5">
            <h3 className="text-sm font-bold">Существующие должности</h3>

            {positions.length === 0 ? (
              <p className="mt-3 text-sm text-[#929087]">
                Должностей пока нет.
              </p>
            ) : (
              <div className="mt-3 space-y-2">
                {positions.map((position) => {
                  const head = activeAppointments.find(
                    (item) =>
                      item.position_id === position.id &&
                      item.role === "head"
                  );

                  const assistants = activeAppointments.filter(
                    (item) =>
                      item.position_id === position.id &&
                      item.role === "assistant"
                  );

                  return (
                    <div
                      key={position.id}
                      className="rounded-xl border border-[#EEEAE1] p-4"
                    >
                      <p className="font-semibold">{position.title}</p>
                      {position.description && (
                        <p className="mt-1 text-xs leading-5 text-[#929087]">
                          {position.description}
                        </p>
                      )}
                      <div className="mt-3 space-y-1 text-xs text-[#777970]">
                        <p>
                          Руководитель:{" "}
                          <span className="font-semibold text-[#343832]">
                            {head?.citizen_name || "Не назначен"}
                          </span>
                        </p>
                        <p>
                          Заместителей: {assistants.length}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-[#E8E4DC] bg-white p-5 md:p-6">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#A58A4C]">
            Кадровые назначения
          </p>
          <h2 className="mt-2 text-lg font-bold">Назначить гражданина</h2>
          <p className="mt-1 text-xs leading-5 text-[#929087]">
            Один гражданин может занимать несколько разных должностей.
          </p>

          <form onSubmit={appointCitizen} className="mt-5 space-y-4">
            <label className="block text-xs font-semibold text-[#777970]">
              Номер паспорта
              <div className="mt-2 flex gap-2">
                <input
                  value={citizenNumber}
                  onChange={(e) => {
                    setCitizenNumber(e.target.value);
                    setCitizen(null);
                    setLookupError("");
                  }}
                  placeholder="Например, ПС-1"
                  className="min-w-0 flex-1 rounded-xl border border-[#E5E0D6] px-4 py-3 text-sm outline-none focus:border-[#B99A51]"
                />
                <button
                  type="button"
                  onClick={findCitizen}
                  disabled={lookupLoading}
                  className={secondaryButton}
                >
                  {lookupLoading ? "Поиск..." : "Найти"}
                </button>
              </div>
            </label>

            {lookupError && (
              <p className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                {lookupError}
              </p>
            )}

            {citizen && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                  Гражданин найден
                </p>
                <p className="mt-2 font-bold text-[#20231F]">
                  {citizen.full_name}
                </p>
                <p className="mt-1 text-xs text-[#777970]">
                  Паспорт: {citizen.citizen_number}
                </p>
              </div>
            )}

            <label className="block text-xs font-semibold text-[#777970]">
              Должность
              <select
                required
                value={positionId}
                onChange={(e) => setPositionId(e.target.value)}
                className={inputClass}
              >
                <option value="">Выберите должность</option>
                {positions.map((position) => (
                  <option key={position.id} value={position.id}>
                    {position.title}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-xs font-semibold text-[#777970]">
              Статус назначения
              <select
                value={role}
                onChange={(e) =>
                  setRole(e.target.value as "head" | "assistant")
                }
                className={inputClass}
              >
                <option value="head">Руководитель должности</option>
                <option value="assistant">Заместитель</option>
              </select>
            </label>

            {role === "head" && (
              <p className="rounded-xl border border-[#E8DDC3] bg-[#F8F5EC] p-3 text-xs leading-5 text-[#79683F]">
                При назначении нового руководителя прежнее назначение
                руководителя этой должности будет завершено. Заместители
                останутся на своих местах.
              </p>
            )}

            <button
              type="submit"
              disabled={!citizen || !positionId || saving}
              className={primaryButton}
            >
              {saving ? "Оформление..." : "Подтвердить назначение"}
            </button>
          </form>
        </div>
      </div>

      <div className="rounded-2xl border border-[#E8E4DC] bg-white p-5 md:p-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold">История назначений</h2>
            <p className="mt-1 text-xs text-[#929087]">
              Все кадровые изменения сохраняются в реестре.
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setFilter("active")}
              className={filter === "active" ? primaryButton : secondaryButton}
            >
              Действующие
            </button>
            <button
              onClick={() => setFilter("all")}
              className={filter === "all" ? primaryButton : secondaryButton}
            >
              Все
            </button>
            <button onClick={loadData} className={secondaryButton}>
              ↻
            </button>
          </div>
        </div>

        {loading ? (
          <p className="py-10 text-center text-sm text-[#929087]">
            Загружаем реестр...
          </p>
        ) : visibleAppointments.length === 0 ? (
          <p className="py-10 text-center text-sm text-[#929087]">
            Назначений пока нет.
          </p>
        ) : (
          <div className="mt-5 space-y-3">
            {visibleAppointments.map((item) => (
              <article
                key={item.id}
                className="rounded-xl border border-[#EEEAE1] p-4"
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#A58A4C]">
                        {item.role === "head" ? "Руководитель" : "Заместитель"}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold ${
                          item.status === "active"
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                            : "border-[#E5E0D6] bg-[#F5F4F0] text-[#777970]"
                        }`}
                      >
                        {item.status === "active" ? "Действует" : "Завершено"}
                      </span>
                    </div>

                    <h3 className="mt-2 font-bold">{item.citizen_name}</h3>
                    <p className="mt-1 text-sm text-[#777970]">
                      {item.position?.title || "Должность не найдена"}
                    </p>
                    <p className="mt-1 text-xs text-[#929087]">
                      Паспорт: {item.citizen_number}
                    </p>
                    <p className="mt-1 text-[10px] text-[#A09E96]">
                      Назначен:{" "}
                      {new Date(item.appointed_at).toLocaleString("ru-RU")}
                    </p>
                  </div>

                  {item.status === "active" && (
                    <button
                      onClick={() => endAppointment(item)}
                      className="rounded-xl border border-red-200 px-4 py-3 text-sm font-semibold text-red-700 hover:bg-red-50"
                    >
                      Снять с должности
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-[#E6DDC6] bg-[#F2EEDF] p-5">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#94783A]">
          Примечание
        </p>
        <p className="mt-2 text-sm leading-6 text-[#6F6347]">
          Реестр должностей является частью вымышленного проекта Ничегония.
          Назначения и должности не имеют юридической силы.
        </p>
      </div>
    </section>
  );
}
