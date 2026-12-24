"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Appointment = {
  id: string;
  position_id: string;
  role: "head" | "assistant";
  appointed_at: string;
};

type Position = {
  id: string;
  title: string;
};

type DisplayAppointment = Appointment & {
  title: string;
};

type PageGovernmentProps = {
  passportNumber: string;
  applicationNumber?: string;
};

export default function PageGovernment({
  passportNumber,
  applicationNumber,
}: PageGovernmentProps) {
  const [appointments, setAppointments] = useState<
    DisplayAppointment[]
  >([]);

  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function loadAppointments() {
      try {
        const numbers = [
          ...new Set(
            [passportNumber, applicationNumber]
              .filter(Boolean)
              .map((number) => number!.trim())
          ),
        ];

        if (!numbers.length) {
          if (mounted) setLoading(false);
          return;
        }

        // Получаем только действующие назначения
        const { data: appointmentData, error: appointmentError } =
          await supabase
            .from("government_appointments")
            .select("id, position_id, role, appointed_at")
            .in("citizen_number", numbers)
            .eq("status", "active")
            .order("appointed_at", { ascending: true });

        if (appointmentError) {
          throw appointmentError;
        }

        if (!appointmentData?.length) {
          if (mounted) {
            setAppointments([]);
            setHasError(false);
          }
          return;
        }

        // Получаем названия соответствующих должностей
        const positionIds = [
          ...new Set(
            appointmentData.map(
              (appointment) => appointment.position_id
            )
          ),
        ];

        const { data: positionData, error: positionError } =
          await supabase
            .from("government_positions")
            .select("id, title")
            .in("id", positionIds);

        if (positionError) {
          throw positionError;
        }

        const positions = (positionData || []) as Position[];

        const result: DisplayAppointment[] =
          appointmentData.map((appointment) => {
            const position = positions.find(
              (item) =>
                item.id === appointment.position_id
            );

            return {
              ...appointment,
              title: position?.title || "Государственная должность",
            } as DisplayAppointment;
          });

        // Сначала руководители, затем помощники
        result.sort((a, b) => {
          if (a.role === b.role) return 0;
          return a.role === "head" ? -1 : 1;
        });

        if (mounted) {
          setAppointments(result);
          setHasError(false);
        }
      } catch (error) {
        console.error(
          "Ошибка загрузки государственных должностей:",
          error
        );

        if (mounted) {
          setHasError(true);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    loadAppointments();

    // Обновляем информацию каждые 15 секунд,
    // пока страница паспорта открыта.
    const interval = window.setInterval(
      loadAppointments,
      15000
    );

    return () => {
      mounted = false;
      window.clearInterval(interval);
    };
  }, [passportNumber, applicationNumber]);

  function formatDate(date: string) {
    return new Date(date).toLocaleDateString("ru-RU", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  }

  return (
    <div className="passport-page">
      <div className="passport-inner government-passport">

        {/* ШАПКА */}

        <div className="government-passport-header">
          <div className="government-passport-emblem">
            Н
          </div>

          <div>
            <div className="government-passport-country">
              РЕСПУБЛИКА НИЧЕГОНИЯ
            </div>

            <div className="government-passport-subtitle">
              ГОСУДАРСТВЕННЫЙ РЕЕСТР
            </div>
          </div>
        </div>

        <div className="government-passport-line" />

        {/* ЗАГОЛОВОК */}

        <div className="government-passport-title">
          Государственные
          <br />
          должности
        </div>

        <div className="government-passport-description">
          Действующие назначения гражданина
        </div>

        {/* НОМЕР ПАСПОРТА */}

        <div className="government-passport-number">
          <span>ПАСПОРТ</span>
          <strong>{passportNumber}</strong>
        </div>

        {/* СПИСОК ДОЛЖНОСТЕЙ */}

        <div className="government-passport-list">

          {loading && (
            <div className="government-passport-empty">
              Загрузка сведений...
            </div>
          )}

          {!loading && hasError && (
            <div className="government-passport-empty">
              Не удалось загрузить сведения о должностях.
              <br />
              Попробуйте открыть паспорт повторно.
            </div>
          )}

          {!loading &&
            !hasError &&
            appointments.length === 0 && (
              <div className="government-passport-empty">
                <div className="government-empty-symbol">
                  Н
                </div>

                <div>
                  На данный момент гражданин
                  <br />
                  не занимает государственных
                  <br />
                  должностей.
                </div>
              </div>
            )}

          {!loading &&
            !hasError &&
            appointments.map((appointment, index) => (
              <div
                key={appointment.id}
                className="government-position-card"
              >
                <div className="government-position-top">
                  <div className="government-position-role">
                    {appointment.role === "head"
                      ? "РУКОВОДИТЕЛЬ"
                      : "ПОМОЩНИК"}
                  </div>

                  <div className="government-position-index">
                    {String(index + 1).padStart(2, "0")}
                  </div>
                </div>

                <div className="government-position-title">
                  {appointment.title}
                </div>

                <div className="government-position-date">
                  В должности с{" "}
                  {formatDate(appointment.appointed_at)}
                </div>
              </div>
            ))}

        </div>

        {/* НИЖНЯЯ ЧАСТЬ */}

        <div className="government-passport-footer">
          <div className="government-passport-line" />

          <div className="government-passport-motto">
            НИЧЕГО. НО СТАБИЛЬНО.
          </div>

          <div className="government-passport-disclaimer">
            Творческий и развлекательный проект.
            <br />
            Игровой документ, не является
            удостоверением личности.
          </div>
        </div>

      </div>
    </div>
  );
}