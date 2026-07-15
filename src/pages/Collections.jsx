import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDarkMode } from '../hooks/useDarkMode';
import { useAuth } from '../context/AuthContext';
import { getCollections } from '../services/collectionService';
import SearchBar from '../components/SearchBar/SearchBar';
import CollectionCard from '../components/CollectionCard/CollectionCard';
import styles from './Collections.module.css';

function Collections() {
  const [dark, setDark] = useDarkMode();
  const [menuOpen, setMenuOpen] = useState(false);
  const [collections, setCollections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    setLoading(true);
    setError(null);
    getCollections()
      .then(setCollections)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className={styles.page}>
      {/* ── NAV ── */}
      <header className={styles.nav}>
        <Link to="/" className={styles.navWordmark}>
          <span className={styles.navV}>v</span>Comics
          <span className={styles.navDb}>DB</span>
        </Link>
        <nav className={styles.navLinks}>
          <Link to="/" className={styles.navLink}>Inicio</Link>
          <Link to="/catalog" className={styles.navLink}>Catálogo</Link>
          <Link to="/collections" className={`${styles.navLink} ${styles.navLinkActive}`}>Colecciones</Link>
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
            <Link to="/" className={styles.mobileLink}>Inicio</Link>
            <Link to="/catalog" className={styles.mobileLink}>Catálogo</Link>
            <Link to="/collections" className={`${styles.mobileLink} ${styles.mobileLinkActive}`}>Colecciones</Link>
          </nav>
        )}
      </header>

      {/* ── HERO ── */}
      <section className={styles.hero}>
        <h1 className={styles.title}>Colecciones</h1>
        {!loading && !error && (
          <p className={styles.subtitle}>
            <span className={styles.count}>{collections.length}</span> series disponibles
          </p>
        )}
      </section>

      {/* ── GRID ── */}
      <main className={styles.main}>
        {loading && (
          <div className={styles.spinner} role="status" aria-label="Cargando colecciones">
            <span className={styles.spinnerDot} />
            <span className={styles.spinnerDot} />
            <span className={styles.spinnerDot} />
          </div>
        )}

        {error && !loading && (
          <div className={styles.error} role="alert">
            <p>No se pudieron cargar las colecciones. {error}</p>
            <button className={styles.retryBtn} onClick={() => window.location.reload()}>
              Reintentar
            </button>
          </div>
        )}

        {!loading && !error && collections.length === 0 && (
          <p className={styles.empty}>No hay colecciones registradas aún.</p>
        )}

        {!loading && !error && collections.length > 0 && (
          <div className={styles.grid} data-testid="collections-grid">
            {collections.map((col) => (
              <CollectionCard
                key={col.id}
                name={col.name}
                publisher={col.publisher}
                ongoingCollection={col.ongoingCollection}
                wantToComplete={col.wantToComplete}
                issueCount={col.issueCount}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default Collections;
