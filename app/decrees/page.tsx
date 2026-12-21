const decrees = [
  { number: "001", category: "ОСНОВЫ ГОСУДАРСТВА", title: "Об утверждении Конституции Ничегонии", intro: "Об установлении основного документа, определяющего принципы, устройство и внутренние правила Ничегонии.", articles: ["Утвердить Конституцию Ничегонии в качестве основного внутреннего документа вымышленного проекта.", "Считать положения Конституции ориентиром для разработки последующих внутренних документов и правил.", "Опубликовать текст Конституции на официальном портале Ничегонии."] },
  { number: "002", category: "ГОСУДАРСТВЕННОЕ УСТРОЙСТВО", title: "Об утверждении структуры Правительства Ничегонии", intro: "Об определении основных органов, ведомств и специальных учреждений в структуре Правительства Ничегонии.", articles: ["Утвердить опубликованную на портале структуру Правительства Ничегонии как организационную модель проекта.", "Считать должности вакантными до публикации отдельного решения о назначении соответствующего лица.", "Предусмотреть возможность создания, преобразования и упразднения ведомств отдельными решениями Президента."] },
  { number: "003", category: "КАДРОВАЯ ПОЛИТИКА", title: "О порядке назначения государственных должностных лиц", intro: "Об установлении единого порядка назначения руководителей и представителей государственных органов проекта.", articles: ["Назначение на должности высшего руководства, министров и руководителей специальных органов оформлять отдельными указами.", "В каждом указе указывать наименование должности, имя назначаемого лица и дату вступления решения в силу.", "Допускать совмещение должностей, если иное не установлено отдельным решением.", "Не считать публикацию перечня должностей подтверждением назначения на них конкретных лиц."] },
  { number: "004", category: "НАГРАДЫ И ЗВАНИЯ", title: "Об учреждении почётных званий Ничегонии", intro: "О создании системы почётного признания заслуг граждан в культурной, общественной и творческой жизни Ничегонии.", articles: ["Учредить систему почётных званий Ничегонии, перечень которых публикуется на странице Правительства.", "Присвоение звания оформлять отдельной записью или официальным указом.", "Почётные звания не являются государственными должностями и не предоставляют управленческих полномочий.", "Учитывать вклад граждан, доброжелательность, инициативность и способность сохранять стабильность даже в непростых обстоятельствах."] },
] as const;

export default function DecreesPage() {
  return (
    <main className="min-h-screen overflow-x-hidden bg-[#F7F6F3] text-[#111111]">
      <header className="sticky top-0 z-40 border-b border-black/10 bg-[#F7F6F3]/95 backdrop-blur">
        <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 sm:px-8">
          <a href="/" className="group flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center border border-[#C9A646] font-serif text-xl text-[#C9A646]">Н</span>
            <span><span className="block text-[9px] font-semibold tracking-[0.25em] text-gray-500">ФЕДЕРАЛЬНАЯ РЕСПУБЛИКА</span><span className="block text-sm font-bold tracking-[0.16em]">НИЧЕГОНИЯ</span></span>
          </a>
          <nav className="hidden items-center gap-7 text-[10px] font-semibold tracking-[0.15em] lg:flex">
            <a className="hover:text-[#9B7A20]" href="/">ГЛАВНАЯ</a><a className="hover:text-[#9B7A20]" href="/government">ПРАВИТЕЛЬСТВО</a><a className="hover:text-[#9B7A20]" href="/constitution">КОНСТИТУЦИЯ</a>
          </nav>
          <a href="/cabinet" className="border border-[#111111] bg-[#111111] px-4 py-3 text-[10px] font-bold tracking-[0.12em] text-white hover:bg-transparent hover:text-[#111111]">ЛИЧНЫЙ КАБИНЕТ</a>
        </div>
      </header>

      <section className="relative overflow-hidden bg-[#111111] py-20 text-white sm:py-28">
        <div className="pointer-events-none absolute -right-24 -top-32 h-[440px] w-[440px] rounded-full border border-[#C9A646]/20" />
        <div className="pointer-events-none absolute -right-10 -top-16 h-[330px] w-[330px] rounded-full border border-[#C9A646]/10" />
        <div className="pointer-events-none absolute right-[8%] top-0 select-none font-serif text-[clamp(260px,42vw,600px)] leading-none text-white/[0.025]">У</div>
        <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mb-8 flex items-center gap-4"><span className="h-px w-12 bg-[#C9A646]" /><p className="text-[10px] font-semibold tracking-[0.32em] text-[#C9A646]">ОФИЦИАЛЬНЫЕ ДОКУМЕНТЫ</p></div>
          <p className="mb-5 text-xs tracking-[0.2em] text-white/40">ФЕДЕРАЛЬНАЯ РЕСПУБЛИКА НИЧЕГОНИЯ</p>
          <h1 className="max-w-5xl font-serif text-6xl leading-[0.88] tracking-[-0.04em] sm:text-8xl lg:text-[112px]">АРХИВ<br /><span className="text-[#C9A646]">УКАЗОВ</span></h1>
          <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_300px] lg:items-end">
            <p className="max-w-2xl font-serif text-xl leading-relaxed text-white/75 sm:text-2xl">Решения, документы и важные события государственной жизни. Всё зафиксировано. Даже если пока ничего не произошло.</p>
            <div className="border-l border-white/15 pl-6"><p className="mb-3 text-[9px] tracking-[0.25em] text-white/35">ПОДПИСЫВАЕТ ДОКУМЕНТЫ</p><p className="font-serif text-3xl">welqw</p><p className="mt-1 text-[10px] tracking-[0.18em] text-[#C9A646]">ПРЕЗИДЕНТ НИЧЕГОНИИ</p></div>
          </div>
        </div>
      </section>

      <section className="border-b border-[#C9A646]/40 bg-[#EDE9DF]">
        <div className="mx-auto grid max-w-7xl gap-5 px-5 py-7 sm:grid-cols-[1fr_auto] sm:items-center sm:px-8">
          <div><p className="mb-2 text-[9px] font-bold tracking-[0.25em] text-[#9B7A20]">ВАЖНОЕ УТОЧНЕНИЕ</p><p className="max-w-3xl text-sm leading-relaxed text-gray-600">Архив относится к вымышленному творческому, развлекательному и сатирическому проекту. Документы не являются нормативными правовыми актами и не имеют юридической силы. Представленные ниже материалы — проекты, пока они не утверждены и не подписаны.</p></div>
          <a href="/project-status" className="text-[10px] font-bold tracking-[0.14em] underline decoration-[#C9A646] underline-offset-4">СТАТУС ПРОЕКТА →</a>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
        <div className="mb-10"><p className="mb-4 text-[10px] font-bold tracking-[0.3em] text-[#9B7A20]">01 / ДОКУМЕНТООБОРОТ</p><h2 className="font-serif text-4xl leading-[0.95] sm:text-5xl">ГОСУДАРСТВЕННЫЕ УКАЗЫ</h2><p className="mt-5 max-w-2xl text-sm leading-relaxed text-gray-500 sm:text-base">Здесь размещаются документы Президента Ничегонии. Номер закрепляется за документом в архиве; дата и статус отражают фактическое состояние его утверждения.</p></div>
        <div className="mb-10 grid gap-4 sm:grid-cols-3">
          {[["ДОКУМЕНТОВ В АРХИВЕ","04"],["УТВЕРЖДЁННЫХ УКАЗОВ","00"],["НА РАССМОТРЕНИИ","04"]].map(([label, value]) => <div key={label} className="border border-black/10 bg-white p-6"><p className="text-[9px] font-bold tracking-[0.2em] text-gray-400">{label}</p><p className="mt-3 font-serif text-4xl">{value}</p></div>)}
        </div>
        <div className="space-y-5">
          {decrees.map((decree) => <article key={decree.number} className="border border-black/10 bg-white">
            <div className="grid gap-6 p-6 sm:grid-cols-[112px_1fr] sm:p-9">
              <div className="border-b border-black/10 pb-5 sm:border-b-0 sm:border-r sm:pb-0"><p className="text-[9px] font-bold tracking-[0.2em] text-gray-400">УКАЗ №</p><p className="mt-2 font-serif text-5xl text-[#C9A646]">{decree.number}</p></div>
              <div>
                <div className="mb-4 flex flex-wrap items-center gap-3"><span className="text-[9px] font-bold tracking-[0.2em] text-[#9B7A20]">{decree.category}</span><span className="border border-[#C9A646]/40 px-2.5 py-1 text-[8px] font-bold tracking-[0.13em] text-[#9B7A20]">ПРОЕКТ ДОКУМЕНТА</span></div>
                <h3 className="max-w-4xl font-serif text-2xl leading-tight sm:text-3xl">{decree.title}</h3><p className="mt-3 text-[10px] tracking-[0.12em] text-gray-400">ДАТА УТВЕРЖДЕНИЯ НЕ УСТАНОВЛЕНА</p><p className="mt-6 max-w-3xl text-sm leading-relaxed text-gray-600">{decree.intro}</p>
                <div className="mt-7 border-t border-black/10 pt-6"><p className="mb-4 text-[9px] font-bold tracking-[0.2em] text-gray-400">ПОСТАНОВЛЯЕТСЯ В ПРОЕКТЕ</p><ol className="space-y-3">{decree.articles.map((article, i) => <li key={i} className="flex gap-4 text-sm leading-relaxed text-gray-600"><span className="font-serif text-lg text-[#C9A646]">{String(i + 1).padStart(2, "0")}</span><span>{article}</span></li>)}</ol></div>
                <div className="mt-8 flex flex-col justify-between gap-5 border-t border-black/10 pt-5 sm:flex-row sm:items-end"><div><p className="text-[8px] font-bold tracking-[0.2em] text-gray-400">ПРЕДУСМОТРЕННАЯ ПОДПИСЬ</p><p className="mt-2 font-serif text-xl">welqw</p><p className="mt-1 text-[9px] tracking-[0.16em] text-[#9B7A20]">ПРЕЗИДЕНТ НИЧЕГОНИИ</p></div><p className="max-w-xs text-[10px] leading-relaxed text-gray-400">Подпись и дата вступления в силу будут добавлены после утверждения документа.</p></div>
              </div>
            </div>
          </article>)}
        </div>
      </section>

      <section className="bg-[#EDE9DF] py-14"><div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-5 sm:flex-row sm:items-center sm:px-8"><div><p className="text-[9px] font-bold tracking-[0.25em] text-[#9B7A20]">СВЯЗАННЫЕ РАЗДЕЛЫ</p><h2 className="mt-3 font-serif text-3xl">Государственное устройство</h2></div><div className="flex flex-wrap gap-3"><a href="/government" className="border border-[#111111] px-5 py-3 text-[10px] font-bold tracking-[0.12em] hover:bg-[#111111] hover:text-white">ПРАВИТЕЛЬСТВО →</a><a href="/constitution" className="border border-[#C9A646] bg-[#C9A646] px-5 py-3 text-[10px] font-bold tracking-[0.12em] text-[#111111] hover:bg-transparent">КОНСТИТУЦИЯ →</a></div></div></section>

      <footer className="bg-[#111111] py-10 text-white"><div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-5 sm:flex-row sm:items-center sm:px-8"><div><p className="text-[9px] tracking-[0.25em] text-white/40">ФЕДЕРАЛЬНАЯ РЕСПУБЛИКА</p><p className="mt-1 text-sm font-bold tracking-[0.16em]">НИЧЕГОНИЯ</p><p className="mt-3 text-xs text-white/35">Ничего. Но стабильно.</p></div><div className="flex flex-wrap gap-x-6 gap-y-3 text-[10px] font-semibold tracking-[0.13em] text-white/50"><a className="hover:text-[#C9A646]" href="/">ГЛАВНАЯ</a><a className="hover:text-[#C9A646]" href="/government">ПРАВИТЕЛЬСТВО</a><a className="hover:text-[#C9A646]" href="/decrees">АРХИВ УКАЗОВ</a><a className="hover:text-[#C9A646]" href="/project-status">СТАТУС ПРОЕКТА</a></div><p className="text-[9px] tracking-[0.12em] text-white/25">© 2026 · ТВОРЧЕСКИЙ ПРОЕКТ</p></div></footer>
    </main>
  );
}
