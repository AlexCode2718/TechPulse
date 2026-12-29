import { useState } from 'react';
import { api } from '../api/client.js';
import { useFetchList } from '../hooks/useFetchList.js';
import Pagination from '../components/Pagination.jsx';

const FILTERS = [
  { value: '', label: 'Все' },
  { value: 'pending', label: 'На модерации' },
  { value: 'published', label: 'Опубликованы' },
  { value: 'rejected', label: 'Отклонены' },
];
const STATUS_LABELS = { pending: 'на модерации', published: 'опубликован', rejected: 'отклонён' };

export default function CommentsModeration() {
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [viewing, setViewing] = useState(null);
  const path = `/api/admin/comments?status=${status}&page=${page}`;
  const { loading, error, data, reload } = useFetchList(path);

  const moderate = async (comment, next) => {
    try {
      await api(`/api/admin/comments/${comment.id}`, { method: 'PUT', body: { status: next } });
      reload();
    } catch (err) {
      alert(err.message);
    }
  };

  const remove = async (comment) => {
    if (!window.confirm('Удалить комментарий?')) return;
    try {
      await api(`/api/admin/comments/${comment.id}`, { method: 'DELETE' });
      reload();
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div>
      <h1>Комментарии</h1>
      <div className="admin-tabs" role="tablist">
        {FILTERS.map((filter) => (
          <button key={filter.value} type="button" role="tab" aria-selected={status === filter.value}
            className={status === filter.value ? 'active' : ''}
            onClick={() => { setStatus(filter.value); setPage(1); }}>
            {filter.label}
          </button>
        ))}
      </div>
      {error && <p className="admin-error" role="alert">{error.message}</p>}
      {loading && <p className="admin-muted">Загрузка…</p>}
      {data && (
        <>
          <table className="admin-table">
            <thead><tr><th>Ник</th><th>Фрагмент</th><th>Статья</th><th>Дата</th><th>Статус</th><th></th></tr></thead>
            <tbody>
              {data.items.map((comment) => (
                <tr key={comment.id}>
                  <td>{comment.nickname}</td>
                  <td className="td-ellipsis">{comment.body}</td>
                  <td>{comment.article_title}</td>
                  <td>{new Date(comment.created_at).toLocaleDateString('ru-RU')}</td>
                  <td><span className={`badge ${comment.status === 'published' ? 'badge--ok' : comment.status === 'rejected' ? 'badge--bad' : 'badge--draft'}`}>{STATUS_LABELS[comment.status]}</span></td>
                  <td className="admin-actions">
                    <button type="button" onClick={() => setViewing(comment)}>Просмотр</button>
                    {comment.status !== 'published' && <button type="button" onClick={() => moderate(comment, 'published')}>Опубликовать</button>}
                    {comment.status !== 'rejected' && <button type="button" onClick={() => moderate(comment, 'rejected')}>Отклонить</button>}
                    <button type="button" className="danger" onClick={() => remove(comment)}>Удалить</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {data.items.length === 0 && <p className="admin-muted">Нет комментариев с таким статусом.</p>}
          <Pagination page={data.page} totalPages={data.totalPages} onChange={setPage} />
        </>
      )}
      {viewing && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={() => setViewing(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>{viewing.nickname}</h2>
            <p className="admin-muted">{viewing.article_title}</p>
            <p>{viewing.body}</p>
            <button type="button" onClick={() => setViewing(null)}>Закрыть</button>
          </div>
        </div>
      )}
    </div>
  );
}
