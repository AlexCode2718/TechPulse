import { useState } from 'react';
import { api } from '../api/client.js';

export default function LoginPage({ onLogged }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      await api('/api/admin/login', { method: 'POST', body: { username, password } });
      onLogged(username);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="admin-login">
      <form className="admin-form" onSubmit={submit}>
        <h1>Админ-панель</h1>
        <p className="page-sub">Вход для редакции TechPulse</p>
        {error && <p className="admin-error" role="alert">{error}</p>}
        <label>
          Логин
          <input type="text" value={username} maxLength={50} onChange={(e) => setUsername(e.target.value)} required autoComplete="username" autoFocus />
        </label>
        <label>
          Пароль
          <input type="password" value={password} maxLength={200} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
        </label>
        <button className="btn" type="submit" disabled={busy}>{busy ? 'Вход…' : 'Войти'}</button>
        <p className="admin-muted">5 неудачных попыток — блокировка на 15 минут.</p>
      </form>
    </div>
  );
}
