import { Link, useParams } from 'react-router-dom';
import { useFetchList } from '../hooks/useFetchList.js';
import { useSiteMeta, useHubTitle } from '../context/site-meta.jsx';
import { formatDate, formatDateTime, plural } from '../utils/format.js';
import { renderContent } from '../utils/render-content.jsx';
import ArticleCard from '../components/ArticleCard.jsx';
import RatingWidget from '../components/RatingWidget.jsx';
import CommentForm from '../components/CommentForm.jsx';

export default function ArticlePage() {
  const { slug } = useParams();
  const { dbMode } = useSiteMeta();
  const hubTitle = useHubTitle();
  const article = useFetchList(`/api/articles/${encodeURIComponent(slug)}`);
  const comments = useFetchList(dbMode ? `/api/articles/${encodeURIComponent(slug)}/comments` : null);
  const similar = useFetchList(`/api/articles/${encodeURIComponent(slug)}/similar`);

  if (article.loading) return <p className="empty">Загрузка…</p>;
  if (article.error?.status === 404) {
    return (
      <section className="error-page">
        <h1>404</h1>
        <p>Такой страницы нет — возможно, статья скрыта или адрес измен.</p>
        <Link className="btn" to="/">Вернуться в ленту</Link>
      </section>
    );
  }
  if (article.error) return <p className="form-error" role="alert">{article.error.message}</p>;

  const data = article.data;
  const commentItems = comments.data?.items || [];
  const similarItems = similar.data?.items || [];

  return (
    <article className="article">
      <header className="article-head">
        {data.hubs?.length > 0 && (
          <div className="chips">
            {data.hubs.map((hub) => (
              <Link key={hub} className="chip" to={`/hubs/${hub}`}>{hubTitle(hub)}</Link>
            ))}
          </div>
        )}
        <h1>{data.title}</h1>
        <div className="article-meta">
          <Link className="meta-author" to={`/authors/${data.authorSlug}`}>{data.authorName}</Link>
          <time datetime={data.publishedAt || data.createdAt}>{formatDate(data.publishedAt || data.createdAt)}</time>
          <span>{data.views} {plural(data.views, ['просмотр', 'просмотра', 'просмотров'])}</span>
        </div>
      </header>

      {data.coverImage && (
        <img className="article-cover" src={data.coverImage} alt={`Обложка статьи: ${data.title}`} />
      )}

      <div className="article-content">
        {renderContent(data.content)}
      </div>

      {dbMode && <RatingWidget slug={data.slug} up={data.ratingUp} down={data.ratingDown} />}

      <section className="comments" aria-label="Комментарии">
        <h2>Комментарии ({commentItems.length})</h2>
        {commentItems.length > 0 ? (
          commentItems.map((comment) => (
            <div className="comment" key={comment.id}>
              <div className="comment-head">
                <strong>{comment.nickname}</strong>
                <time datetime={comment.createdAt}>{formatDateTime(comment.createdAt)}</time>
              </div>
              <p>{comment.body}</p>
            </div>
          ))
        ) : (
          <p className="empty">Пока нет опубликованных комментариев. Будьте первым!</p>
        )}
        {dbMode ? (
          <CommentForm slug={data.slug} />
        ) : (
          <p className="note">Комментарии и рейтинги отключены в демо-режиме (CONTENT_SOURCE=json).</p>
        )}
      </section>

      {similarItems.length > 0 && (
        <section className="similar" aria-label="Читайте также">
          <h2>Читайте также</h2>
          <div className="cards cards--compact">
            {similarItems.map((item) => (
              <ArticleCard key={item.id} article={item} />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
