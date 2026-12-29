import { Link } from 'react-router-dom';
import { NAV_ITEMS } from './Header.jsx';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-col">
          <h3>TechPulse</h3>
          <p>Техноблог о разработке, инфраструктуре, карьере и науке.</p>
        </div>
        <div className="footer-col">
          <h3>Навигация</h3>
          <ul>
            {NAV_ITEMS.map((item) => (
              <li key={item.href}><Link to={item.href}>{item.label}</Link></li>
            ))}
          </ul>
        </div>
        <div className="footer-col">
          <h3>Контакты</h3>
          <ul>
            <li><a href="mailto:hello@techpulse.example">hello@techpulse.example</a></li>
            <li><a href="tel:+74950000000">+7 (495) 000-00-00</a></li>
          </ul>
          <div className="socials">
            <a href="https://github.com" aria-label="GitHub" title="GitHub">
              <svg viewBox="0 0 16 16" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z"/></svg>
            </a>
            <a href="https://t.me" aria-label="Telegram" title="Telegram">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M9.04 15.14 8.8 18.6c.35 0 .5-.15.68-.33l1.9-1.82 3.94 2.89c.72.4 1.24.19 1.43-.67l2.6-12.2c.23-1.07-.39-1.49-1.1-1.23L3.42 10.9c-1.04.4-1.02.98-.18 1.24l3.86 1.2 8.97-5.63c.42-.28.8-.12.49.16Z"/></svg>
            </a>
            <a href="/rss" aria-label="RSS" title="RSS">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M4 4a16 16 0 0 1 16 16h-3A13 13 0 0 0 4 7Zm0 5.5A10.5 10.5 0 0 1 14.5 20h-3A7.5 7.5 0 0 0 4 12.5ZM6 18a2 2 0 1 1 0-4 2 2 0 0 1 0 4Z"/></svg>
            </a>
          </div>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© 2026 TechPulse</span>
        <Link className="admin-link" to="/admin">Админ-панель</Link>
      </div>
    </footer>
  );
}
