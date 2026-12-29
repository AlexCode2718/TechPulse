import { useState } from 'react';
import { api } from '../api/client.js';
import { useFetchList } from '../hooks/useFetchList.js';
import Pagination from '../components/Pagination.jsx';

const FILTERS = [
  { value: '', label: 'Все' },
  { value: 'new', label: 'Новые' },
  { value: 'in_progress', label: 'В работе' },
  { value: 'done', label: 'Завершены' },
];
const SUBJECT_LABELS = { topic: 'Предложение темы', erratum: 'Эрратум', cooperation: 'Сотрудничество', other: 'Другое' };

export default function MessagesAdmin() {
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [viewing, setViewing] = useState(null);
  const path = `/api/admin/messages?status=${status}&page=${page}`;
  const { loading, error, data, reload } = useFetchList(path);

  const setStatusOf = async (message, next) => {
    try {
      await api(`/api/admin/messages/${message.id}`, { method: 'PUT', body: { status: next } });
      reload();
    } catch (err) {
      alert(err.message);
    }
  };

  const remove = async (message) => {
    if (!window.confirm('Удалить обращение?')) return;
    try {
      await api(`/api/admin/messages/${message.id}`, { method: 'DELETE' });
      reload();
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div>
      <h1>Обращения</h1>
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
            <thead><tr><th>Имя</th><th>E-mail</th><th>Тема</th><th>Дата</th><th>Статус</th><th></th></tr></thead>
            <tbody>
              {data.items.map((message) => (
                <tr key={message.id}>
                  <td>{message.name}</td>
                  <td>{message.email}</td>
                  <td>{SUBJECT_LABELS[message.subject] || message.subject}</td>
                  <td>{new Date(message.created_at).toLocaleDateString('ru-RU')}</td>
                  <td>
                    <select value={message.status} onChange={(e) => setStatusOf(message, e.target.value)} aria-label="Статус обращения">
                      <option value="new">Новое</option>
                      <option value="in_progress">В работе</option>
                      <option value="done">Завершено</option>
                    </select>
                  </td>
                  <td className="admin-actions">
                    <button type="button" onClick={() => setViewing(message)}>Просмотр</button>
                    <button type="button" className="danger" onClick={() => remove(message)}>Удалить</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {data.items.length === 0 && <p className="admin-muted">Нет обращений с таким статусом.</p>}
          <Pagination page={data.page} totalPages={data.totalPages} onChange={setPage} />
        </>
      )}
      {viewing && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={() => setViewing(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>{viewing.name} — {SUBJECT_LABELS[viewing.subject] || viewing.subject}</h2>
            <p className="admin-muted">{viewing.email}{viewing.phone ? ` · ${viewing.phone}` : ''}</p>
            <p>{viewing.body}</p>
            <button type="button" onClick={() => setViewing(null)}>Закрыть</button>
          </div>
        </div>
      )}
    </div>
  );
}
