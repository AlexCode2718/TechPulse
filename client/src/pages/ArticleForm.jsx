import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/client.js';
import { toSlug } from '../utils/slug.js';

const EMPTY = {
  title: '', slug: '', excerpt: '', content: '', coverImage: '',
  hubs: [], authorName: '', authorSlug: '', isPublished: false,
};

export default function ArticleForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [meta, setMeta] = useState({ hubs: [], authors: [], media: [] });
  const [slugTouched, setSlugTouched] = useState(Boolean(id));
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    Promise.all([api('/api/admin/meta'), api('/api/admin/media?page=1')])
      .then(([meta, media]) => {
        setMeta({ ...meta, media: media.items || [] });
        if (id) {
          return api(`/api/admin/articles/${id}`).then((article) => {
            setForm({
              title: article.title,
              slug: article.slug,
              excerpt: article.excerpt || '',
              content: article.content || '',
              coverImage: article.cover_image || '',
              hubs: article.hubs || [],
              authorName: article.author_name,
              authorSlug: article.author_slug,
              isPublished: Boolean(article.is_published),
            });
          });
        }
        return null;
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoaded(true));
  }, [id]);

  const set = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }));

  const onTitle = (event) => {
    const title = event.target.value;
    setForm((prev) => ({ ...prev, title, slug: slugTouched ? prev.slug : toSlug(title) }));
  };

  const toggleHub = (slug) =>
    setForm((prev) => ({
      ...prev,
      hubs: prev.hubs.includes(slug) ? prev.hubs.filter((h) => h !== slug) : [...prev.hubs, slug],
    }));

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      const body = { ...form, excerpt: form.excerpt || '' };
      if (id) {
        await api(`/api/admin/articles/${id}`, { method: 'PUT', body });
      } else {
        await api('/api/admin/articles', { method: 'POST', body });
      }
      navigate('/admin/articles');
    } catch (err) {
      setError(err.details?.map((d) => d.message).join('; ') || err.message);
    } finally {
      setBusy(false);
    }
  };

  if (!loaded) return <p className="admin-muted">Загрузка…</p>;

  return (
    <div>
      <h1>{id ? 'Редактирование статьи' : 'Новая статья'}</h1>
      <form className="admin-form" onSubmit={submit}>
        {error && <p className="admin-error" role="alert">{error}</p>}
        <label>Заголовок<input type="text" value={form.title} onChange={onTitle} maxLength={255} /></label>
        <label>Slug
          <input type="text" value={form.slug} onChange={(e) => { setSlugTouched(true); setForm((prev) => ({ ...prev, slug: e.target.value })); }} maxLength={255} />
          <span className="admin-hint">Авто-транслитерация из заголовка; правка вручную.</span>
        </label>
        <label>Excerpt
          <textarea rows={2} value={form.excerpt} onChange={set('excerpt')} maxLength={500} />
          <span className="admin-hint">≤ 500 символов.</span>
        </label>
        <label>Текст статьи
          <textarea rows={12} value={form.content} onChange={set('content')} placeholder={'Абзацы разделяются пустой строкой.\nБлоки кода — в тройных обратных кавычках.'} />
        </label>
        <label>Обложка (из медиатеки или URL)
          <select value={form.coverImage} onChange={set('coverImage')}>
            <option value="">— без обложки (градиент-заглушка) —</option>
            {meta.media.map((item) => <option key={item.id} value={item.image_path}>{item.title}</option>)}
          </select>
        </label>
        <label>Или URL обложки<input type="text" value={form.coverImage.startsWith('/uploads/') ? '' : form.coverImage} onChange={(e) => setForm((prev) => ({ ...prev, coverImage: e.target.value }))} placeholder="https://…" /></label>
        <fieldset className="admin-fieldset">
          <legend>Хабы</legend>
          {meta.hubs.map((hub) => (
            <label className="admin-check" key={hub.slug}>
              <input type="checkbox" checked={form.hubs.includes(hub.slug)} onChange={() => toggleHub(hub.slug)} />
              {hub.title}
            </label>
          ))}
        </fieldset>
        <div className="admin-row">
          <label>Автор (имя)<input type="text" value={form.authorName} onChange={set('authorName')} maxLength={100} list="authors-list" /></label>
          <label>Автор (slug)<input type="text" value={form.authorSlug} onChange={set('authorSlug')} maxLength={100} list="authors-list" /></label>
          <datalist id="authors-list">
            {meta.authors.map((author) => <option key={author.slug} value={author.slug}>{author.name}</option>)}
          </datalist>
        </div>
        <label className="admin-check">
          <input type="checkbox" checked={form.isPublished} onChange={(e) => setForm((prev) => ({ ...prev, isPublished: e.target.checked }))} />
          Опубликована
        </label>
        <button className="btn" type="submit" disabled={busy}>{busy ? 'Сохранение…' : 'Сохранить'}</button>
      </form>
    </div>
  );
}
