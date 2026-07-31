import { getCities, getCompanies } from "@/lib/db";

export const dynamic = "force-dynamic";
const PAGE_SIZE = 50;
type Params = Promise<{ q?: string; city?: string; page?: string }>;

function makeHref(q: string, city: string, page: number) {
  const p = new URLSearchParams();
  if (q) p.set("q", q); if (city) p.set("city", city); if (page > 1) p.set("page", String(page));
  return `/companies${p.size ? `?${p}` : ""}`;
}

export default async function CompaniesPage({ searchParams }: { searchParams: Params }) {
  const params = await searchParams;
  const query = (params.q ?? "").trim().slice(0, 100);
  const city = (params.city ?? "").trim().slice(0, 100);
  const parsedPage = Number.parseInt(params.page ?? "1", 10);
  const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const [{ companies, total }, cities] = await Promise.all([getCompanies({ query, city, page, limit: PAGE_SIZE }), getCities()]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return <main className="shell">
    <div className="eyebrow">Polza Agency · техническое задание</div>
    <h1 className="title">Компании</h1>
    <p className="subtitle">Серверная выборка из PostgreSQL. Поиск и фильтрация передаются через URL.</p>
    <section className="panel">
      <form className="filters" action="/companies" method="get">
        <input className="control" type="search" name="q" defaultValue={query} placeholder="Поиск по названию" aria-label="Поиск по названию" />
        <select className="control" name="city" defaultValue={city} aria-label="Фильтр по городу">
          <option value="">Все города</option>{cities.map((item) => <option key={item}>{item}</option>)}
        </select>
        <button className="button" type="submit">Найти</button>
      </form>
      <div className="summary">Найдено: <strong>{total}</strong> · Страница {Math.min(page, pages)} из {pages}</div>
      <div className="table-wrap">
        {companies.length ? <table><thead><tr><th>Компания</th><th>Категория</th><th>Город / адрес</th><th>Рейтинг</th><th>Контакты</th></tr></thead>
          <tbody>{companies.map((company) => <tr key={company.source_id}>
            <td><div className="company">{company.name}</div><div className="muted">{company.source_id}</div></td>
            <td>{company.category}</td><td><div>{company.city}</div><div className="muted">{company.address}</div></td>
            <td><span className="rating">{company.rating ?? "—"}</span><div className="muted">{company.reviews_count} отзывов</div></td>
            <td>{company.site ? <a className="site" href={company.site} target="_blank" rel="noreferrer">Сайт</a> : <span className="muted">Нет сайта</span>}<div className="muted">{company.phone ?? "Нет телефона"}</div></td>
          </tr>)}</tbody></table> : <div className="empty">Компании по заданным условиям не найдены.</div>}
      </div>
      <nav className="pagination" aria-label="Пагинация">
        <a className={`page-link ${page <= 1 ? "disabled" : ""}`} href={makeHref(query, city, page - 1)}>← Назад</a>
        <span className="muted">{page} / {pages}</span>
        <a className={`page-link ${page >= pages ? "disabled" : ""}`} href={makeHref(query, city, page + 1)}>Вперёд →</a>
      </nav>
    </section>
  </main>;
}
