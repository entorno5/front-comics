import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDarkMode } from '../../hooks/useDarkMode';
import { useAuth } from '../../context/AuthContext';
import SearchBar from '../SearchBar/SearchBar';
import styles from './PageNav.module.css';

const LINKS = [
  { to: '/', label: 'Inicio', key: 'home' },
  { to: '/catalog', label: 'Mis cómics', key: 'catalog' },
  { to: '/collections', label: 'Mis colecciones', key: 'collections' },
  { to: '/published/comics', label: 'Cómics publicados', key: 'published-comics' },
  { to: '/published/collections', label: 'Colecciones publicadas', key: 'published-collections' },
];

function PageNav({ active }) {
  const [dark, setDark] = useDarkMode();
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, logout, isAdmin } = useAuth() ?? {};
  const navigate = useNavigate();

  const links = isAdmin
    ? [...LINKS, { to: '/admin', label: 'Gestión', key: 'admin' }]
    : LINKS;

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <header className={styles.nav}>
      <Link to="/" className={styles.navWordmark}>
        <span className={styles.navV}>v</span>Comics
        <span className={styles.navDb}>DB</span>
      </Link>
      <nav className={styles.navLinks}>
        {links.map((link) => (
          <Link
            key={link.key}
            to={link.to}
            className={`${styles.navLink} ${active === link.key ? styles.navLinkActive : ''}`}
          >
            {link.label}
          </Link>
        ))}
      </nav>
      <div className={styles.navControls}>
        <SearchBar />
        <button
          className={styles.themeToggle}
          onClick={() => setDark((d) => !d)}
          aria-label={dark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
        >
          {dark ? '☀' : '☾'}
        </button>
        <div className={styles.userChip}>
          <span className={styles.userNick}>{user?.nickname}</span>
          <button className={styles.logoutBtn} onClick={handleLogout} aria-label="Cerrar sesión">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
              <polyline points="16 17 21 12 16 7"/>
              <line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
            Salir
          </button>
        </div>
        <button
          className={styles.hamburger}
          onClick={() => setMenuOpen((o) => !o)}
          aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={menuOpen}
        >
          {menuOpen ? '✕' : '☰'}
        </button>
      </div>
      {menuOpen && (
        <nav className={styles.mobileMenu} onClick={() => setMenuOpen(false)}>
          {links.map((link) => (
            <Link
              key={link.key}
              to={link.to}
              className={`${styles.mobileLink} ${active === link.key ? styles.mobileLinkActive : ''}`}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}

export default PageNav;
