import { useEffect, useState } from 'react';
import { api } from '../api/client.js';

const SUBJECT_LABELS = { topic: 'Предложение темы', erratum: 'Эрратум', cooperation: 'Сотрудничество', other: 'Другое' };

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' });
  const [pwMsg, setPwMsg] = useState(null);

  useEffect(() => {
    api('/api/admin/stats').then(setStats).catch((err) => setError(err.message));
  }, []);

  const changePassword = async (event) => {
    event.preventDefault();
    setPwMsg(null);
    try {
      await api('/api/admin/password', { method: 'PUT', body: pw });
      setPwMsg({ ok: true, text: 'Пароль обновлён' });
      setPw({ currentPassword: '', newPassword: '' });
    } catch (err) {
      setPwMsg({ ok: false, text: err.details?.[0]?.message || err.message });
    }
  };

  if (error) return <p className="admin-error" role="alert">{error}</p>;
  if (!stats) return <p className="admin-muted">Загрузка…</p>;

  return (
    <div>
      <h1>Дашборд</h1>
      <div className="stats-grid">
        <div className="stat-card"><span className="stat-value">{stats.articles.total}</span><span className="stat-label">статей всего</span></div>
        <div className="stat-card"><span className="stat-value">{stats.articles.published}</span><span className="stat-label">опубликовано</span></div>
        <div className="stat-card"><span className="stat-value">{stats.articles.drafts}</span><span className="stat-label">черновиков</span></div>
        <div className="stat-card"><span className="stat-value">{stats.commentsPending}</span><span className="stat-label">на модерации</span></div>
        <div className="stat-card"><span className="stat-value">{stats.messagesNew}</span><span className="stat-label">новых обращений</span></div>
        <div className="stat-card"><span className="stat-value">{stats.mediaCount}</span><span className="stat-label">элементов медиатеки</span></div>
      </div>

      <div className="admin-columns">
        <section>
          <h2>Комментарии на модерации</h2>
          {stats.recentComments.length === 0 && <p className="admin-muted">Очередь пуста.</p>}
          {stats.recentComments.map((comment) => (
            <div className="mini-card" key={comment.id}>
              <strong>{comment.nickname}</strong> — {comment.article_title}
              <p>{comment.body.slice(0, 140)}{comment.body.length > 140 ? '…' : ''}</p>
            </div>
          ))}
        </section>
        <section>
          <h2>Новые обращения</h2>
          {stats.recentMessages.length === 0 && <p className="admin-muted">Новых обращений нет.</p>}
          {stats.recentMessages.map((message) => (
            <div className="mini-card" key={message.id}>
              <strong>{message.name}</strong> — {SUBJECT_LABELS[message.subject] || message.subject}
              <p>{message.email}</p>
            </div>
          ))}
        </section>
      </div>

      <section className="admin-section">
        <h2>Смена пароля</h2>
        <form className="admin-form" onSubmit={changePassword}>
          <label>Текущий пароль<input type="password" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} autoComplete="current-password" /></label>
          <label>Новый пароль<input type="password" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} autoComplete="new-password" /></label>
          <button className="btn" type="submit">Обновить пароль</button>
          {pwMsg && <p className={pwMsg.ok ? 'admin-success' : 'admin-error'} role="status">{pwMsg.text}</p>}
        </form>
      </section>
    </div>
  );
}
