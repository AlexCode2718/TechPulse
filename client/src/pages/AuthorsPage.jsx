import { Link } from 'react-router-dom';
import { useFetchList } from '../hooks/useFetchList.js';

export default function AuthorsPage() {
  const authors = useFetchList('/api/authors');
  if (authors.loading) return <p className="empty">Загрузка…</p>;
  if (authors.error) return <p className="form-error" role="alert">{authors.error.message}</p>;

  return (
    <>
      <section className="page-head">
        <h1>Авторы</h1>
        <p className="page-sub">Кто пишет для TechPulse.</p>
      </section>

      <div className="authors-grid">
        {authors.data.items.map((author) => (
          <Link className="author-card" key={author.slug} to={`/authors/${author.slug}`}>
            <span className="avatar" aria-hidden="true">{author.name.charAt(0)}</span>
            <h2>{author.name}</h2>
            <p>{author.bio}</p>
          </Link>
        ))}
      </div>
    </>
  );
}
