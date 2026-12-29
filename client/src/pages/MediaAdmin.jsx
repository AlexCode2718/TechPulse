import { useRef, useState } from 'react';
import { api } from '../api/client.js';
import { useFetchList } from '../hooks/useFetchList.js';
import Pagination from '../components/Pagination.jsx';

const EMPTY = { title: '', description: '' };

export default function MediaAdmin() {
  const [page, setPage] = useState(1);
  const { loading, error, data, reload } = useFetchList(`/api/admin/media?page=${page}`);
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null);
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState(null);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef(null);

  const startEdit = (item) => {
    setEditId(item.id);
    setForm({ title: item.title, description: item.description || '' });
    setFile(null);
    setMessage(null);
  };

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setMessage(null);
    try {
      const formData = new FormData();
      formData.append('title', form.title);
      formData.append('description', form.description || '');
      if (file) formData.append('file', file);
      if (editId) {
        await api(`/api/admin/media/${editId}`, { method: 'PUT', formData });
        setMessage({ ok: true, text: 'Элемент обновлён' });
      } else {
        await api('/api/admin/media', { method: 'POST', formData });
        setMessage({ ok: true, text: 'Элемент добавлен' });
      }
      setForm(EMPTY);
      setEditId(null);
      setFile(null);
      if (fileRef.current) fileRef.current.value = '';
      reload();
    } catch (err) {
      setMessage({ ok: false, text: err.message });
    } finally {
      setBusy(false);
    }
  };

  const remove = async (item) => {
    if (!window.confirm(`Удалить «${item.title}» вместе с файлом?`)) return;
    try {
      await api(`/api/admin/media/${item.id}`, { method: 'DELETE' });
      reload();
    } catch (err) {
      setMessage({ ok: false, text: err.message });
    }
  };

  return (
    <div>
      <h1>Медиатека обложек</h1>
      {error && <p className="admin-error" role="alert">{error.message}</p>}

      <form className="admin-form admin-form--row" onSubmit={submit}>
        <label>Название<input type="text" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} maxLength={255} required /></label>
        <label>Описание<input type="text" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} maxLength={1000} /></label>
        <label>Файл (jpeg/png/webp, ≤ 5 МБ)<input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setFile(e.target.files[0] || null)} /></label>
        <button className="btn" type="submit" disabled={busy}>{editId ? 'Сохранить' : 'Добавить'}</button>
        {editId && <button type="button" onClick={() => { setEditId(null); setForm(EMPTY); }}>Отмена</button>}
      </form>
      {message && <p className={message.ok ? 'admin-success' : 'admin-error'} role="status">{message.text}</p>}

      {loading && <p className="admin-muted">Загрузка…</p>}
      {data && (
        <>
          <div className="media-grid">
            {data.items.map((item) => (
              <div className="media-card" key={item.id}>
                <img src={item.image_path} alt={item.title} loading="lazy" />
                <div className="media-meta">
                  <strong>{item.title}</strong>
                  <span className="admin-muted">{item.description || ''}</span>
                  <code className="media-path" title="Путь копируется в форму статьи">{item.image_path}</code>
                  <div className="admin-actions">
                    <button type="button" onClick={() => startEdit(item)}>Изменить</button>
                    <button type="button" className="danger" onClick={() => remove(item)}>Удалить</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          {data.items.length === 0 && <p className="admin-muted">Медиатека пуста.</p>}
          <Pagination page={data.page} totalPages={data.totalPages} onChange={setPage} />
        </>
      )}
    </div>
  );
}
