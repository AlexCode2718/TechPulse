import { Link, useSearchParams } from 'react-router-dom';
import { useFetchList } from '../hooks/useFetchList.js';
import ArticleCard from '../components/ArticleCard.jsx';
import PaginationLinks from '../components/PaginationLinks.jsx';

function feedHref({ hub, sort, page }) {
  const params = new URLSearchParams();
  if (hub) params.set('hub', hub);
  if (sort && sort !== 'new') params.set('sort', sort);
  if (page && page !== '1') params.set('page', page);
  const query = params.toString();
  return query ? `/?${query}` : '/';
}

export default function FeedPage() {
  const [params] = useSearchParams();
  const hub = params.get('hub') || '';
  const sort = params.get('sort') === 'rating' ? 'rating' : 'new';
  const page = params.get('page') || '1';

  const feed = useFetchList(`/api/articles?hub=${encodeURIComponent(hub)}&sort=${sort}&page=${encodeURIComponent(page)}`);
  const hubs = useFetchList('/api/hubs');

  if (feed.loading) return <p className="empty">Загрузка…</p>;
  if (feed.error) return <p className="form-error" role="alert">{feed.error.message}</p>;

  const { items, totalPages } = feed.data;
  return (
    <>
      <section className="page-head">
        <h1>Лента статей</h1>
        <p className="page-sub">Свежие материалы блога: сортировка и фильтр по хабам.</p>
      </section>

      <div className="feed-controls">
        <div className="chips" role="group" aria-label="Фильтр по хабам">
          <Link className={`chip${!hub ? ' active' : ''}`} to="/">Все хабы</Link>
          {(hubs.data?.items || []).map((item) => (
            <Link
              key={item.slug}
              className={`chip${hub === item.slug ? ' active' : ''}`}
              to={feedHref({ hub: item.slug, sort })}
            >
              {item.title} <span className="chip-count">{item.articlesCount}</span>
            </Link>
          ))}
        </div>
        <div className="sort" role="group" aria-label="Сортировка">
          <Link className={`sort-link${sort === 'new' ? ' active' : ''}`} to={feedHref({ hub, sort: 'new' })}>Свежие</Link>
          <Link className={`sort-link${sort === 'rating' ? ' active' : ''}`} to={feedHref({ hub, sort: 'rating' })}>По рейтингу</Link>
        </div>
      </div>

      {items.length > 0 ? (
        <>
          <div className="cards">
            {items.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
          <PaginationLinks page={feed.data.page} totalPages={totalPages} />
        </>
      ) : (
        <p className="empty">В этой ленте пока нет статей.</p>
      )}
    </>
  );
}
