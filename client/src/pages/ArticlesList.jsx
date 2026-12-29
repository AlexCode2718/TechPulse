import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';
import { useFetchList } from '../hooks/useFetchList.js';
import Pagination from '../components/Pagination.jsx';

const STATUS_LABELS = { published: 'опубликовано', draft: 'черновик' };

export default function ArticlesList() {
  const [page, setPage] = useState(1);
  const { loading, error, data, reload } = useFetchList(`/api/admin/articles?page=${page}`);

  const toggle = async (article) => {
    try {
      await api(`/api/admin/articles/${article.id}/toggle`, { method: 'POST' });
      reload();
    } catch (err) {
      alert(err.message);
    }
  };

  const remove = async (article) => {
    if (!window.confirm(`Удалить статью «${article.title}» вместе с комментариями и голосами?`)) return;
    try {
      await api(`/api/admin/articles/${article.id}`, { method: 'DELETE' });
      reload();
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div>
      <div className="admin-page-head">
        <h1>Статьи</h1>
        <Link className="btn" to="/articles/new">Новая статья</Link>
      </div>
      {error && <p className="admin-error" role="alert">{error.message}</p>}
      {loading && <p className="admin-muted">Загрузка…</p>}
      {data && (
        <>
          <table className="admin-table">
            <thead>
              <tr><th>Заголовок</th><th>Хабы</th><th>Статус</th><th>Рейтинг</th><th>Комм.</th><th>Просм.</th><th>Дата</th><th></th></tr>
            </thead>
            <tbody>
              {data.items.map((article) => (
                <tr key={article.id}>
                  <td><Link to={`/articles/${article.id}/edit`}>{article.title}</Link></td>
                  <td>{(article.hubs || []).join(', ')}</td>
                  <td><span className={`badge ${article.is_published ? 'badge--ok' : 'badge--draft'}`}>{article.is_published ? STATUS_LABELS.published : STATUS_LABELS.draft}</span></td>
                  <td>{article.rating_up} / {article.rating_down}</td>
                  <td>{article.comments_count}</td>
                  <td>{article.views}</td>
                  <td>{new Date(article.created_at).toLocaleDateString('ru-RU')}</td>
                  <td className="admin-actions">
                    <button type="button" onClick={() => toggle(article)}>{article.is_published ? 'Снять' : 'Опубликовать'}</button>
                    <button type="button" className="danger" onClick={() => remove(article)}>Удалить</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {data.items.length === 0 && <p className="admin-muted">Статей пока нет.</p>}
          <Pagination page={data.page} totalPages={data.totalPages} onChange={setPage} />
        </>
      )}
    </div>
  );
}
