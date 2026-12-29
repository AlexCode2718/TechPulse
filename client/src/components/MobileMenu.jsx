import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

export default function MobileMenu({ items }) {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const isActive = (href) => (href === '/' ? location.pathname === '/' : location.pathname === href || location.pathname.startsWith(href + '/'));

  return (
    <div className="mobile-menu">
      <button
        type="button"
        className="burger"
        aria-expanded={open}
        aria-label={open ? 'Закрыть меню' : 'Открыть меню'}
        onClick={() => setOpen((prev) => !prev)}
      >
        <span /><span /><span />
      </button>
      {open && (
        <div className="mobile-nav-wrap">
          <ul className="mobile-nav">
            {items.map((item) => (
              <li key={item.href}>
                <Link className={isActive(item.href) ? 'active' : ''} to={item.href} onClick={() => setOpen(false)}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
