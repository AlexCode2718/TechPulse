import { useState } from 'react';
import { api } from '../api/client.js';

export default function CommentForm({ slug }) {
  const [nickname, setNickname] = useState('');
  const [body, setBody] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');
    if (nickname.trim().length < 2 || nickname.trim().length > 50) {
      setError('Ник должен быть от 2 до 50 символов');
      return;
    }
    if (body.trim().length < 2 || body.trim().length > 2000) {
      setError('Комментарий должен быть от 2 до 2000 символов');
      return;
    }
    setBusy(true);
    try {
      const res = await api(`/api/articles/${encodeURIComponent(slug)}/comments`, {
        method: 'POST',
        body: { nickname: nickname.trim(), body: body.trim() },
      });
      setSuccess(res.message || 'Комментарий отправлен на модерацию');
      setNickname('');
      setBody('');
    } catch (err) {
      setError(err.details?.[0]?.message || err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="comment-form" onSubmit={submit} noValidate>
      {success && <p className="form-success" role="status">{success}</p>}
      {error && <p className="form-error" role="alert">{error}</p>}
      <label>
        Ник
        <input type="text" value={nickname} maxLength={50} onChange={(e) => setNickname(e.target.value)} placeholder="Ваш ник" />
      </label>
      <label>
        Комментарий
        <textarea rows={4} value={body} maxLength={2000} onChange={(e) => setBody(e.target.value)} placeholder="Поделитесь мнением…" />
      </label>
      <button className="btn" type="submit" disabled={busy}>{busy ? 'Отправка…' : 'Отправить комментарий'}</button>
      <p className="note">Комментарий публикуется после модерации.</p>
    </form>
  );
}
