import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useDarkMode } from '../hooks/useDarkMode';
import { useAuth } from '../context/AuthContext';
import { useCatalog } from '../hooks/useCatalog';
import { searchParamsToFilters } from '../types/ComicFilters';
import SearchBar from '../components/SearchBar/SearchBar';
import ComicCard from '../components/ComicCard/ComicCard';
import styles from './Catalog.module.css';

function Catalog() {
  const [dark, setDark] = useDarkMode();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchParams] = useSearchParams();
  const filters = searchParamsToFilters(searchParams);
  const { comics, totalElements, loading, error, hasMore, sentinelRef, retry } = useCatalog(filters);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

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
          <Link to="/catalog" className={`${styles.navLink} ${styles.navLinkActive}`}>Catálogo</Link>
          <Link to="/collections" className={styles.navLink}>Colecciones</Link>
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
            <Link to="/catalog" className={`${styles.mobileLink} ${styles.mobileLinkActive}`}>Catálogo</Link>
            <Link to="/collections" className={styles.mobileLink}>Colecciones</Link>
          </nav>
        )}
      </header>

      {/* ── HEADER ── */}
      <section className={styles.hero}>
        <h1 className={styles.title}>
          {filters.q ? `Resultados para "${filters.q}"` : 'Catálogo de cómics'}
        </h1>
        {totalElements !== null && (
          <p className={styles.subtitle}>
            <span className={styles.count}>{totalElements}</span> cómics disponibles
          </p>
        )}
      </section>

      {/* ── GRID ── */}
      <main className={styles.main}>
        {comics.length > 0 && (
          <div className={styles.grid} data-testid="comics-grid">
            {comics.map((comic) => (
              <ComicCard
                key={comic.id}
                title={comic.title}
                number={comic.number}
                publisher={comic.publisher}
                price={comic.price}
                description={comic.description}
                publishedDate={comic.publishedDate}
              />
            ))}
          </div>
        )}

        {/* Centinela — disparador del scroll infinito */}
        <div ref={sentinelRef} className={styles.sentinel} aria-hidden="true" />

        {/* Spinner */}
        {loading && (
          <div className={styles.spinner} role="status" aria-label="Cargando cómics">
            <span className={styles.spinnerDot} />
            <span className={styles.spinnerDot} />
            <span className={styles.spinnerDot} />
          </div>
        )}

        {/* Error */}
        {error && !loading && (
          <div className={styles.error} role="alert">
            <p>No se pudo cargar la página. {error}</p>
            <button className={styles.retryBtn} onClick={retry}>Reintentar</button>
          </div>
        )}

        {/* Sin resultados para el filtro activo */}
        {comics.length === 0 && !loading && !error && filters.q && (
          <p className={styles.endMessage}>
            No se encontraron cómics para &ldquo;{filters.q}&rdquo;
          </p>
        )}

        {/* Fin del catálogo */}
        {!hasMore && !loading && !error && comics.length > 0 && (
          <p className={styles.endMessage}>Has llegado al final del catálogo 🎉</p>
        )}
      </main>
    </div>
  );
}

export default Catalog;
