const ministries = [
  ["01", "Министерство внутренних дел", "Следит за внутренним порядком, общественным спокойствием и тем, чтобы ничего не выходило из-под контроля."],
  ["02", "Министерство культуры", "Отвечает за традиции, мемы, культурное наследие и сохранение национального ничего."],
  ["03", "Министерство цифрового развития", "Развивает цифровую инфраструктуру, электронные сервисы и государственные технологии."],
  ["04", "Министерство иностранных дел", "Представляет Ничегонию во внешнем мире и поддерживает дипломатические отношения."],
  ["05", "Министерство ничего", "Координирует вопросы, которые не относятся ни к одному другому ведомству. Или относятся ко всем."],
  ["06", "Министерство кофе и стратегического отдыха", "Формирует политику в области перерывов, кофе, восстановления сил и разумного бездействия."],
  ["07", "Министерство времени и опозданий", "Изучает природу опозданий, переносов сроков и фразы «буду через пять минут»."],
] as const;

const agencies = [
  ["Уполномоченный по отсутствующим вопросам", "Рассматривает обращения, в которых вопрос так и не был сформулирован."],
  ["Главный архивариус бесполезных документов", "Обеспечивает сохранность документов, которые однажды могут оказаться совершенно не нужны."],
  ["Главный специалист по созданию важного вида", "Следит за тем, чтобы государственные лица выглядели занятыми даже в отсутствие срочных задач."],
  ["Омбудсмен по делам ничегошек", "Защищает права граждан и выслушивает жалобы на чрезмерную занятость."],
  ["Председатель комиссии по рассмотрению комиссий", "Оценивает необходимость существования других комиссий и при необходимости создаёт новые."],
  ["Хранитель государственной стабильности", "Наблюдает за тем, чтобы привычный порядок вещей оставался привычным."],
  ["Главный инспектор по ничегонеделанию", "Проводит плановые проверки качества отдыха и эффективности бездействия."],
  ["Уполномоченный по крайне неважным вопросам", "Рассматривает вопросы, которые не требуют срочного рассмотрения."],
  ["Директор департамента бессмысленных инициатив", "Принимает, регистрирует и направляет на рассмотрение инициативы без очевидной практической цели."],
  ["Главный наблюдатель за происходящим", "Наблюдает за текущей ситуацией и при необходимости подтверждает, что ситуация наблюдается."],
] as const;

const honoraryTitles = [
  "Почётный Ничегошка",
  "Заслуженный бездельник Ничегонии",
  "Великий Ничегошек",
  "Хранитель стабильности",
  "Посол хорошего настроения",
  "Почётный свидетель отсутствия событий",
  "Герой Ничегонии",
  "Заслуженный деятель ничего",
] as const;

function SectionHeading({ index, eyebrow, title, description }: {
  index: string; eyebrow: string; title: string; description?: string;
}) {
  return (
    <div className="mb-10">
      <p className="mb-4 text-[10px] font-bold tracking-[0.3em] text-[#9B7A20]">
        {index} / {eyebrow}
      </p>
      <h2 className="font-serif text-4xl leading-[0.95] sm:text-5xl">{title}</h2>
      {description && <p className="mt-5 max-w-2xl text-sm leading-relaxed text-gray-500 sm:text-base">{description}</p>}
    </div>
  );
}

function Vacant() {
  return <span className="inline-flex border border-[#C9A646]/40 px-3 py-1 text-[9px] font-bold tracking-[0.16em] text-[#9B7A20]">ДОЛЖНОСТЬ ВАКАНТНА</span>;
}

export default function GovernmentPage() {
  return (
    <main className="min-h-screen overflow-x-hidden bg-[#F7F6F3] text-[#111111]">
      <header className="sticky top-0 z-40 border-b border-black/10 bg-[#F7F6F3]/95 backdrop-blur">
        <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 sm:px-8">
          <a href="/" className="group flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center border border-[#C9A646] font-serif text-xl text-[#C9A646] transition group-hover:bg-[#111111]">Н</span>
            <span>
              <span className="block text-[9px] font-semibold tracking-[0.25em] text-gray-500">ФЕДЕРАЛЬНАЯ РЕСПУБЛИКА</span>
              <span className="block text-sm font-bold tracking-[0.16em]">НИЧЕГОНИЯ</span>
            </span>
          </a>
          <nav className="hidden items-center gap-7 text-[10px] font-semibold tracking-[0.15em] lg:flex">
            <a className="transition hover:text-[#9B7A20]" href="/">ГЛАВНАЯ</a>
            <a className="transition hover:text-[#9B7A20]" href="#structure">СТРУКТУРА</a>
            <a className="transition hover:text-[#9B7A20]" href="#ministries">МИНИСТЕРСТВА</a>
            <a className="transition hover:text-[#9B7A20]" href="#titles">НАГРАДЫ</a>
            <a className="transition hover:text-[#9B7A20]" href="/decrees">АРХИВ УКАЗОВ</a>
          </nav>
          <a href="/cabinet" className="border border-[#111111] bg-[#111111] px-4 py-3 text-[10px] font-bold tracking-[0.12em] text-white transition hover:bg-transparent hover:text-[#111111]">ЛИЧНЫЙ КАБИНЕТ</a>
        </div>
      </header>

      <section className="relative overflow-hidden bg-[#111111] py-20 text-white sm:py-28">
        <div className="pointer-events-none absolute -right-24 -top-32 h-[440px] w-[440px] rounded-full border border-[#C9A646]/20" />
        <div className="pointer-events-none absolute -right-10 -top-16 h-[330px] w-[330px] rounded-full border border-[#C9A646]/10" />
        <div className="pointer-events-none absolute right-[8%] top-0 select-none font-serif text-[clamp(260px,42vw,600px)] leading-none text-white/[0.025]">Н</div>
        <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mb-8 flex items-center gap-4">
            <span className="h-px w-12 bg-[#C9A646]" />
            <p className="text-[10px] font-semibold tracking-[0.32em] text-[#C9A646]">ГОСУДАРСТВЕННОЕ УСТРОЙСТВО</p>
          </div>
          <p className="mb-5 text-xs tracking-[0.2em] text-white/40">ФЕДЕРАЛЬНАЯ РЕСПУБЛИКА НИЧЕГОНИЯ</p>
          <h1 className="max-w-5xl font-serif text-6xl leading-[0.88] tracking-[-0.04em] sm:text-8xl lg:text-[112px]">ПРАВИТЕЛЬСТВО<br /><span className="text-[#C9A646]">НИЧЕГОНИИ</span></h1>
          <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_300px] lg:items-end">
            <p className="max-w-2xl font-serif text-xl leading-relaxed text-white/75 sm:text-2xl">Система органов управления, должностей и ведомств, обеспечивающих стабильность. Даже если управлять особенно нечем.</p>
            <div className="border-l border-white/15 pl-6">
              <p className="mb-3 text-[9px] tracking-[0.25em] text-white/35">ГЛАВА ГОСУДАРСТВА</p>
              <p className="font-serif text-3xl">welqw</p>
              <p className="mt-1 text-[10px] tracking-[0.18em] text-[#C9A646]">ПРЕЗИДЕНТ НИЧЕГОНИИ</p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-[#C9A646]/40 bg-[#EDE9DF]">
        <div className="mx-auto grid max-w-7xl gap-5 px-5 py-7 sm:grid-cols-[1fr_auto] sm:items-center sm:px-8">
          <div>
            <p className="mb-2 text-[9px] font-bold tracking-[0.25em] text-[#9B7A20]">ОФИЦИАЛЬНОЕ УТОЧНЕНИЕ</p>
            <p className="max-w-3xl text-sm leading-relaxed text-gray-600">Все должности, органы и правила на этой странице являются частью вымышленной игровой вселенной Ничегонии. Это творческий, развлекательный и сатирический проект, а не реальная система государственного управления.</p>
          </div>
          <a href="/project-status" className="text-[10px] font-bold tracking-[0.14em] text-[#111111] underline decoration-[#C9A646] underline-offset-4">СТАТУС ПРОЕКТА →</a>
        </div>
      </section>

      <section id="structure" className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
        <SectionHeading index="01" eyebrow="ВЫСШЕЕ РУКОВОДСТВО" title="СТРУКТУРА ВЛАСТИ" description="Основные должности, формирующие руководство Ничегонии. На данный момент указанные ниже позиции, кроме президента, остаются вакантными." />
        <div className="grid gap-px border border-black/10 bg-black/10 md:grid-cols-2">
          <div className="bg-[#111111] p-7 text-white sm:p-9 md:col-span-2">
            <p className="mb-5 text-[9px] tracking-[0.25em] text-[#C9A646]">ГЛАВА ГОСУДАРСТВА</p>
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
              <div><h3 className="font-serif text-4xl sm:text-5xl">Президент</h3><p className="mt-2 text-sm text-white/45">welqw</p></div>
              <span className="inline-flex self-start border border-[#C9A646]/50 px-3 py-2 text-[9px] font-bold tracking-[0.16em] text-[#C9A646]">ДЕЙСТВУЮЩИЙ ГЛАВА</span>
            </div>
          </div>
          {[
            ["Вице-президент", "Замещает президента в предусмотренных проектным устройством случаях."],
            ["Премьер-министр", "Координирует работу правительства и деятельность министерств."],
            ["Государственный секретарь", "Отвечает за официальные акты, государственный архив и документооборот."],
          ].map(([name, desc], i) => (
            <article key={name} className="flex min-h-[190px] flex-col justify-between bg-white p-7 sm:p-9">
              <div><p className="mb-4 text-[9px] tracking-[0.22em] text-gray-400">РУКОВОДСТВО · 0{i + 2}</p><h3 className="font-serif text-2xl sm:text-3xl">{name}</h3><p className="mt-3 max-w-lg text-sm leading-relaxed text-gray-500">{desc}</p></div>
              <div className="mt-6"><Vacant /></div>
            </article>
          ))}
        </div>
      </section>

      <section id="ministries" className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <SectionHeading index="02" eyebrow="ИСПОЛНИТЕЛЬНЫЕ ВЕДОМСТВА" title="МИНИСТЕРСТВА" description="Каждое министерство отвечает за отдельное направление государственной жизни. Назначения руководителей будут опубликованы отдельными указами." />
          <div className="border-t border-black/10">
            {ministries.map(([number, name, description]) => (
              <article key={number} className="grid gap-4 border-b border-black/10 py-7 sm:grid-cols-[64px_1fr_auto] sm:items-center sm:gap-8">
                <span className="font-serif text-3xl text-[#C9A646]">{number}</span>
                <div><h3 className="font-serif text-xl sm:text-2xl">{name}</h3><p className="mt-2 max-w-2xl text-sm leading-relaxed text-gray-500">{description}</p></div>
                <div className="sm:justify-self-end"><Vacant /></div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
        <SectionHeading index="03" eyebrow="ОСОБЫЕ УЧРЕЖДЕНИЯ" title="СЛУЖБЫ И КОМИССИИ" description="Специальные органы, созданные для решения задач особой важности. Степень этой важности определяется отдельно." />
        <div className="grid gap-4 md:grid-cols-2">
          {agencies.map(([name, description], i) => (
            <article key={name} className="border border-black/10 bg-white p-6 sm:p-7">
              <div className="mb-5 flex items-center justify-between gap-4"><span className="font-serif text-2xl text-[#C9A646]">{String(i + 1).padStart(2, "0")}</span><Vacant /></div>
              <h3 className="font-serif text-xl leading-snug sm:text-2xl">{name}</h3>
              <p className="mt-3 text-sm leading-relaxed text-gray-500">{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="titles" className="bg-[#111111] py-16 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <SectionHeading index="04" eyebrow="ПРИЗНАНИЕ ЗАСЛУГ" title="ПОЧЁТНЫЕ ЗВАНИЯ" description="Почётные звания отмечают вклад граждан в развитие культуры, традиций и общественной жизни Ничегонии. Они не являются государственными должностями и не предоставляют управленческих полномочий." />
          <div className="grid gap-px border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
            {honoraryTitles.map((title, i) => (
              <div key={title} className="bg-[#111111] p-6 sm:p-7">
                <p className="mb-7 font-serif text-3xl text-[#C9A646]">{String(i + 1).padStart(2, "0")}</p>
                <p className="font-serif text-xl leading-snug">{title}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
        <SectionHeading index="05" eyebrow="ПОРЯДОК УПРАВЛЕНИЯ" title="КАК ЭТО РАБОТАЕТ" description="Базовые правила организации органов и должностей внутри вымышленной вселенной проекта." />
        <div className="grid gap-8 border-t border-black/10 pt-8 md:grid-cols-2">
          {[
            ["Назначение руководителей", "Президент назначает и освобождает от должности вице-президента, премьер-министра, государственного секретаря, министров и руководителей специальных органов."],
            ["Вакантные должности", "Должность может оставаться вакантной до отдельного назначения. Публикация названия должности не означает, что на неё уже назначен человек."],
            ["Совмещение должностей", "В рамках лора один человек может занимать несколько должностей, если президентом не установлено иное."],
            ["Создание и упразднение органов", "Президент может учреждать новые ведомства и комиссии, изменять их полномочия или упразднять их."],
            ["Официальные указы", "Назначения и важные изменения оформляются отдельными указами и публикуются в официальных материалах Ничегонии."],
            ["Почётные звания", "Почётные звания присваиваются за заслуги и признание, но сами по себе не дают права принимать государственные решения."],
          ].map(([title, description], i) => (
            <article key={title} className="flex gap-5">
              <span className="font-serif text-2xl text-[#C9A646]">{String(i + 1).padStart(2, "0")}</span>
              <div><h3 className="font-semibold">{title}</h3><p className="mt-2 text-sm leading-relaxed text-gray-500">{description}</p></div>
            </article>
          ))}
        </div>
      </section>

      <footer className="bg-[#111111] py-10 text-white">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-5 sm:flex-row sm:items-center sm:px-8">
          <div><p className="text-[9px] tracking-[0.25em] text-white/40">ФЕДЕРАЛЬНАЯ РЕСПУБЛИКА</p><p className="mt-1 text-sm font-bold tracking-[0.16em]">НИЧЕГОНИЯ</p><p className="mt-3 text-xs text-white/35">Ничего. Но стабильно.</p></div>
          <div className="flex flex-wrap gap-x-6 gap-y-3 text-[10px] font-semibold tracking-[0.13em] text-white/50"><a className="hover:text-[#C9A646]" href="/">ГЛАВНАЯ</a><a className="hover:text-[#C9A646]" href="/test">ГРАЖДАНСТВО</a><a className="hover:text-[#C9A646]" href="/first-union">НИЧЕГОШКИ</a><a className="hover:text-[#C9A646]" href="/decrees">АРХИВ УКАЗОВ</a><a className="hover:text-[#C9A646]" href="/project-status">СТАТУС ПРОЕКТА</a></div>
          <p className="text-[9px] tracking-[0.12em] text-white/25">© 2026 · ТВОРЧЕСКИЙ ПРОЕКТ</p>
        </div>
      </footer>
    </main>
  );
}
