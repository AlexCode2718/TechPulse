import { useEffect, useState } from 'react';
import { NavLink, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import MobileMenu from './MobileMenu.jsx';

export const NAV_ITEMS = [
  { href: '/', label: 'Лента' },
  { href: '/hubs', label: 'Хабы' },
  { href: '/authors', label: 'Авторы' },
  { href: '/about', label: 'О проекте' },
  { href: '/contacts', label: 'Контакты' },
];

export default function Header() {
  const [q, setQ] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();

  useEffect(() => {
    if (location.pathname === '/search') setQ(params.get('q') || '');
  }, [location.pathname, params]);

  const submit = (event) => {
    event.preventDefault();
    const query = q.trim();
    navigate(query ? `/search?q=${encodeURIComponent(query)}` : '/search');
  };

  return (
    <header className="site-header">
      <div className="container header-inner">
        <NavLink className="logo" to="/" aria-label="TechPulse — на главную">
          <span className="logo-pulse" aria-hidden="true"></span>TechPulse
        </NavLink>
        <nav className="nav" aria-label="Основная навигация">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.href}
              to={item.href}
              end={item.href === '/'}
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <form className="search" onSubmit={submit} role="search">
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Поиск по статьям" aria-label="Поиск по статьям" />
          <button type="submit" aria-label="Найти">Найти</button>
        </form>
        <div className="burger-slot">
          <MobileMenu items={NAV_ITEMS} />
        </div>
      </div>
    </header>
  );
}
