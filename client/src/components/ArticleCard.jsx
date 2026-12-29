import { Link } from 'react-router-dom';
import { useHubTitle } from '../context/site-meta.jsx';
import { formatDate, plural } from '../utils/format.js';

export default function ArticleCard({ article }) {
  const hubTitle = useHubTitle();
  const cover = article.coverImage;
  return (
    <article className="card">
      {cover ? (
        <Link className="card-cover" to={`/articles/${article.slug}`}>
          <img src={cover} alt={`Обложка: ${article.title}`} loading="lazy" />
        </Link>
      ) : (
        <Link
          className={`card-cover card-cover--placeholder cover-${(article.id || 0) % 4}`}
          to={`/articles/${article.slug}`}
          aria-hidden="true"
          tabIndex={-1}
        />
      )}
      <div className="card-body">
        {article.hubs?.length > 0 && (
          <div className="chips">
            {article.hubs.map((hub) => (
              <Link key={hub} className="chip" to={`/hubs/${hub}`}>{hubTitle(hub)}</Link>
            ))}
          </div>
        )}
        <h2 className="card-title">
          <Link to={`/articles/${article.slug}`}>{article.title}</Link>
        </h2>
        <p className="card-excerpt">{article.excerpt}</p>
        <div className="card-meta">
          <Link className="meta-author" to={`/authors/${article.authorSlug}`}>{article.authorName}</Link>
          <time datetime={article.publishedAt}>{formatDate(article.publishedAt)}</time>
          <span className="meta-rating" title="Рейтинг: плюсы / минусы">▲ {article.ratingUp} ▼ {article.ratingDown}</span>
          <span title="Комментарии">{article.commentsCount} {plural(article.commentsCount, ['комментарий', 'комментария', 'комментариев'])}</span>
          <span title="Просмотры">{article.views} {plural(article.views, ['просмотр', 'просмотра', 'просмотров'])}</span>
        </div>
      </div>
    </article>
  );
}
