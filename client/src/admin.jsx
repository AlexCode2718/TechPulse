import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom';
import './styles/admin.css';
import { api } from './api/client.js';
import LoginPage from './pages/LoginPage.jsx';
import Dashboard from './pages/Dashboard.jsx';
import ArticlesList from './pages/ArticlesList.jsx';
import ArticleForm from './pages/ArticleForm.jsx';
import MediaAdmin from './pages/MediaAdmin.jsx';
import CommentsModeration from './pages/CommentsModeration.jsx';
import MessagesAdmin from './pages/MessagesAdmin.jsx';

function AdminPanel({ onLogout }) {
  return (
    <BrowserRouter basename="/admin">
      <div className="admin-layout">
        <aside className="admin-sidebar">
          <div className="admin-logo">TechPulse <span>админ</span></div>
          <nav className="admin-nav" aria-label="Навигация админ-панели">
            <NavLink to="/" end>Дашборд</NavLink>
            <NavLink to="/articles">Статьи</NavLink>
            <NavLink to="/media">Медиатека</NavLink>
            <NavLink to="/comments">Комментарии</NavLink>
            <NavLink to="/messages">Обращения</NavLink>
          </nav>
          <div className="admin-logout">
            <button type="button" onClick={onLogout}>Выйти</button>
          </div>
        </aside>
        <main className="admin-main">
          <Routes>
            <Route index element={<Dashboard />} />
            <Route path="articles" element={<ArticlesList />} />
            <Route path="articles/new" element={<ArticleForm />} />
            <Route path="articles/:id/edit" element={<ArticleForm />} />
            <Route path="media" element={<MediaAdmin />} />
            <Route path="comments" element={<CommentsModeration />} />
            <Route path="messages" element={<MessagesAdmin />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default function AdminApp() {
  const [state, setState] = useState({ checked: false, authenticated: false });

  useEffect(() => {
    let cancelled = false;
    api('/api/admin/session')
      .then((data) => {
        if (!cancelled) setState({ checked: true, authenticated: Boolean(data.authenticated) });
      })
      .catch(() => {
        if (!cancelled) setState({ checked: true, authenticated: false });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!state.checked) return <p className="admin-muted" style={{ padding: 24 }}>Загрузка…</p>;

  const logout = async () => {
    try {
      await api('/api/admin/logout', { method: 'POST' });
    } catch {
      /* сессия уже сброшена — не важно */
    }
    setState({ checked: true, authenticated: false });
  };

  if (!state.authenticated) return <LoginPage onLogged={() => setState({ checked: true, authenticated: true })} />;
  return <AdminPanel onLogout={logout} />;
}

createRoot(document.getElementById('admin-root')).render(<AdminApp />);
