import { useSearchParams } from 'react-router-dom';
import { useFetchList } from '../hooks/useFetchList.js';
import { plural } from '../utils/format.js';
import ArticleCard from '../components/ArticleCard.jsx';
import PaginationLinks from '../components/PaginationLinks.jsx';

export default function SearchPage() {
  const [params] = useSearchParams();
  const query = params.get('q') || '';
  const page = params.get('page') || '1';
  const data = useFetchList(query ? `/api/search?q=${encodeURIComponent(query)}&page=${encodeURIComponent(page)}` : null);

  return (
    <>
      <section className="page-head">
        <h1>Поиск</h1>
        <p className="page-sub">
          {query ? (
            <>По запросу «<strong>{query}</strong>» найдено: {data.data?.total ?? '…'} {plural(data.data?.total ?? 0, ['результат', 'результата', 'результатов'])}</>
          ) : (
            'Введите запрос в строку поиска выше.'
          )}
        </p>
      </section>

      {query && data.loading && <p className="empty">Загрузка…</p>}
      {query && data.error && <p className="form-error" role="alert">{data.error.message}</p>}
      {query && data.data && data.data.items.length > 0 && (
        <>
          <div className="cards">
            {data.data.items.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
          <PaginationLinks page={data.data.page} totalPages={data.data.totalPages} />
        </>
      )}
      {query && data.data && data.data.items.length === 0 && (
        <p className="empty">Ничего не найдено. Попробуйте другой запрос.</p>
      )}
    </>
  );
}
