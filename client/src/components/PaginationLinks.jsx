import { Link, useSearchParams } from 'react-router-dom';

// Порт partials/pagination.ejs: ссылки сохраняют текущие query-параметры и меняют только page.
export default function PaginationLinks({ page, totalPages }) {
  const [params] = useSearchParams();
  const makeHref = (target) => {
    const next = new URLSearchParams(params);
    if (target > 1) next.set('page', String(target));
    else next.delete('page');
    const query = next.toString();
    return query ? `?${query}` : '';
  };
  if (totalPages <= 1) return null;
  const pages = [];
  for (let p = 1; p <= totalPages; p += 1) pages.push(p);
  return (
    <nav className="pagination" aria-label="Пагинация">
      {page > 1 && <Link className="page-link" to={makeHref(page - 1)} rel="prev">←</Link>}
      {pages.map((p) =>
        p === page ? (
          <span key={p} className="page-link current" aria-current="page">{p}</span>
        ) : (
          <Link key={p} className="page-link" to={makeHref(p)}>{p}</Link>
        ),
      )}
      {page < totalPages && <Link className="page-link" to={makeHref(page + 1)} rel="next">→</Link>}
    </nav>
  );
}
