import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useFetchList } from '../hooks/useFetchList.js';
import ArticleCard from '../components/ArticleCard.jsx';
import PaginationLinks from '../components/PaginationLinks.jsx';

export default function AuthorPage() {
  const { slug } = useParams();
  const [params] = useSearchParams();
  const page = params.get('page') || '1';
  const data = useFetchList(`/api/authors/${encodeURIComponent(slug)}?page=${encodeURIComponent(page)}`);

  if (data.loading) return <p className="empty">Загрузка…</p>;
  if (data.error?.status === 404) {
    return (
      <section className="error-page">
        <h1>404</h1>
        <p>Такой страницы нет — возможно, статья скрыта или адрес измен.</p>
        <Link className="btn" to="/">Вернуться в ленту</Link>
      </section>
    );
  }
  if (data.error) return <p className="form-error" role="alert">{data.error.message}</p>;

  const { author, items, totalPages } = data.data;
  return (
    <>
      <section className="page-head">
        <h1>{author.name}</h1>
        <p className="page-sub">{author.bio}</p>
      </section>

      {items.length > 0 ? (
        <>
          <div className="cards">
            {items.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
          <PaginationLinks page={data.data.page} totalPages={totalPages} />
        </>
      ) : (
        <p className="empty">У автора пока нет опубликованных статей.</p>
      )}
    </>
  );
}
