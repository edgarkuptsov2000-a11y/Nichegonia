"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type Decree = {
  id: string;
  decree_number: string;
  title: string;
  category: string | null;
  intro: string | null;
  content: string;
  status: "draft" | "published";
  created_at?: string | null;
  updated_at?: string | null;
  published_at?: string | null;
};

function formatDate(value?: string | null) {
  if (!value) return "Дата не указана";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Дата не указана";
  return new Intl.DateTimeFormat("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export default function DecreesPage() {
  const [decrees, setDecrees] = useState<Decree[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadDecrees() {
      setLoading(true);
      setError("");

      const { data, error: queryError } = await supabase
        .from("decrees")
        .select(
          "id, decree_number, title, category, intro, content, status, created_at, updated_at, published_at"
        )
        .eq("status", "published")
        .order("published_at", { ascending: false, nullsFirst: false })
        .order("created_at", { ascending: false });

      if (!active) return;

      if (queryError) {
        console.error("PUBLIC DECREES ERROR:", queryError);
        setError("Не удалось загрузить документы. Попробуйте обновить страницу.");
        setDecrees([]);
      } else {
        setDecrees((data || []) as Decree[]);
      }

      setLoading(false);
    }

    loadDecrees();

    return () => {
      active = false;
    };
  }, []);

  const filteredDecrees = useMemo(() => {
    const value = search.trim().toLocaleLowerCase("ru");
    if (!value) return decrees;

    return decrees.filter((decree) =>
      [
        decree.decree_number,
        decree.title,
        decree.category,
        decree.intro,
        decree.content,
      ].some((item) => String(item || "").toLocaleLowerCase("ru").includes(value))
    );
  }, [decrees, search]);

  return (
    <main className="min-h-screen bg-[#F7F6F3] text-[#111111]">
      <header className="sticky top-0 z-30 border-b border-black/10 bg-[#F7F6F3]/95 backdrop-blur">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 sm:px-8">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center border border-[#C9A646] font-serif text-xl text-[#C9A646]">
              Н
            </div>
            <div>
              <p className="text-[9px] font-semibold tracking-[0.24em] text-gray-500">
                ФЕДЕРАЛЬНАЯ РЕСПУБЛИКА
              </p>
              <p className="text-sm font-bold tracking-[0.16em]">НИЧЕГОНИЯ</p>
            </div>
          </Link>

          <Link
            href="/"
            className="border border-black/15 px-4 py-2.5 text-[10px] font-bold tracking-[0.14em] transition hover:border-[#C9A646] hover:text-[#9B7A20]"
          >
            НА ГЛАВНУЮ
          </Link>
        </div>
      </header>

      <section className="relative overflow-hidden bg-[#111111] text-white">
        <div className="pointer-events-none absolute -right-28 -top-40 h-[440px] w-[440px] rounded-full border border-[#C9A646]/20" />
        <div className="pointer-events-none absolute -right-16 -top-28 h-[320px] w-[320px] rounded-full border border-[#C9A646]/10" />

        <div className="relative mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28">
          <div className="mb-7 flex items-center gap-4">
            <span className="h-px w-12 bg-[#C9A646]" />
            <p className="text-[10px] font-semibold tracking-[0.32em] text-[#C9A646]">
              ОФИЦИАЛЬНЫЕ ДОКУМЕНТЫ ПРОЕКТА
            </p>
          </div>

          <p className="mb-5 text-xs tracking-[0.22em] text-white/40">
            АРХИВ ПУБЛИКАЦИЙ
          </p>
          <h1 className="max-w-4xl font-serif text-5xl leading-[0.95] sm:text-7xl lg:text-8xl">
            УКАЗЫ
            <span className="mt-2 block text-[#C9A646]">НИЧЕГОНИИ</span>
          </h1>
          <p className="mt-8 max-w-2xl text-sm leading-relaxed text-white/60 sm:text-base">
            Опубликованные документы, решения и распоряжения в рамках
            вымышленной вселенной Ничегонии.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16">
        <div className="mb-9 flex flex-col gap-5 border-b border-black/10 pb-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-3 text-[10px] font-bold tracking-[0.25em] text-[#9B7A20]">
              РЕЕСТР ДОКУМЕНТОВ
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl">Архив указов</h2>
            <p className="mt-2 text-sm text-gray-500">
              Опубликовано документов: {decrees.length}
            </p>
          </div>

          <label className="block w-full sm:max-w-sm">
            <span className="mb-2 block text-[10px] font-bold tracking-[0.16em] text-gray-500">
              ПОИСК ПО АРХИВУ
            </span>
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Номер, название или текст..."
              className="w-full border border-black/15 bg-white px-4 py-3 text-sm outline-none transition placeholder:text-gray-400 focus:border-[#C9A646]"
            />
          </label>
        </div>

        {loading ? (
          <div className="border border-black/10 bg-white px-6 py-16 text-center">
            <div className="mx-auto mb-4 h-7 w-7 animate-spin rounded-full border-2 border-[#C9A646]/25 border-t-[#9B7A20]" />
            <p className="text-sm text-gray-500">Загружаем архив...</p>
          </div>
        ) : error ? (
          <div className="border border-red-200 bg-white p-6 text-sm text-red-700">
            {error}
          </div>
        ) : filteredDecrees.length === 0 ? (
          <div className="border border-black/10 bg-white px-6 py-16 text-center">
            <p className="mb-3 font-serif text-2xl">
              {decrees.length === 0 ? "Пока ничего не опубликовано" : "Ничего не найдено"}
            </p>
            <p className="mx-auto max-w-md text-sm leading-relaxed text-gray-500">
              {decrees.length === 0
                ? "Когда в административной панели появятся опубликованные указы, они будут отображаться здесь."
                : "Попробуйте изменить поисковый запрос."}
            </p>
          </div>
        ) : (
          <div className="grid gap-4">
            {filteredDecrees.map((decree) => {
              const isOpen = selectedId === decree.id;
              return (
                <article
                  key={decree.id}
                  className="border border-black/10 bg-white transition hover:border-[#C9A646]/60"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedId(isOpen ? null : decree.id)}
                    aria-expanded={isOpen}
                    className="flex w-full flex-col gap-5 p-5 text-left sm:flex-row sm:items-center sm:justify-between sm:p-7"
                  >
                    <div className="min-w-0">
                      <div className="mb-3 flex flex-wrap items-center gap-3">
                        <span className="text-[10px] font-bold tracking-[0.16em] text-[#9B7A20]">
                          УКАЗ № {decree.decree_number}
                        </span>
                        {decree.category && (
                          <span className="border border-black/10 px-2.5 py-1 text-[9px] tracking-[0.1em] text-gray-500">
                            {decree.category}
                          </span>
                        )}
                      </div>
                      <h3 className="font-serif text-2xl leading-tight sm:text-3xl">
                        {decree.title}
                      </h3>
                      {decree.intro && (
                        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-gray-500">
                          {decree.intro}
                        </p>
                      )}
                      <p className="mt-4 text-[10px] tracking-[0.12em] text-gray-400">
                        ОПУБЛИКОВАНО · {formatDate(decree.published_at || decree.created_at)}
                      </p>
                    </div>

                    <span className="flex shrink-0 items-center gap-3 text-[10px] font-bold tracking-[0.15em] text-[#9B7A20]">
                      {isOpen ? "СВЕРНУТЬ" : "ЧИТАТЬ"}
                      <span className="flex h-9 w-9 items-center justify-center border border-[#C9A646]/50 text-lg">
                        {isOpen ? "−" : "+"}
                      </span>
                    </span>
                  </button>

                  {isOpen && (
                    <div className="border-t border-black/10 bg-[#FBFAF7] px-5 py-7 sm:px-7 sm:py-9">
                      <div className="mb-6 flex items-center gap-3">
                        <span className="h-px w-8 bg-[#C9A646]" />
                        <p className="text-[9px] font-bold tracking-[0.2em] text-[#9B7A20]">
                          ПОЛНЫЙ ТЕКСТ ДОКУМЕНТА
                        </p>
                      </div>
                      <div className="whitespace-pre-wrap break-words font-serif text-base leading-[1.9] text-[#292923]">
                        {decree.content}
                      </div>
                      <div className="mt-8 border-t border-black/10 pt-5 text-[9px] tracking-[0.16em] text-gray-400">
                        ФЕДЕРАЛЬНАЯ РЕСПУБЛИКА НИЧЕГОНИЯ · ТВОРЧЕСКИЙ ПРОЕКТ
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section className="border-y border-[#C9A646]/30 bg-[#111111] text-white">
        <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
          <p className="text-[9px] font-bold tracking-[0.22em] text-[#C9A646]">
            РАЗЪЯСНЕНИЕ О СТАТУСЕ
          </p>
          <p className="mt-3 max-w-4xl text-xs leading-relaxed text-white/55">
            Ничегония является вымышленным творческим, развлекательным и
            сатирическим интернет-проектом. Публикуемые здесь указы и документы
            являются частью игровой вселенной и не имеют юридической силы.
          </p>
        </div>
      </section>

      <footer className="bg-[#111111] px-5 py-7 text-center text-[9px] tracking-[0.16em] text-white/30 sm:px-8">
        © 2026 ФЕДЕРАЛЬНАЯ РЕСПУБЛИКА НИЧЕГОНИЯ · НИЧЕГО. НО СТАБИЛЬНО.
      </footer>
    </main>
  );
}
