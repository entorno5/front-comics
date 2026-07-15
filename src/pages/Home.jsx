import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import styles from './Home.module.css';
import { getComics } from '../services/comicService';
import { useDarkMode } from '../hooks/useDarkMode';
import { useAuth } from '../context/AuthContext';
import SearchBar from '../components/SearchBar/SearchBar';
import ComicSlider from '../components/ComicSlider/ComicSlider';
import MockBanner from '../components/MockBanner/MockBanner';
import HeroSection from '../components/HeroSection/HeroSection';
import StatsBar from '../components/StatsBar/StatsBar';
import FeatureSection from '../components/FeatureSection/FeatureSection';
import Footer from '../components/Footer/Footer';

function Home() {
  const [dark, setDark] = useDarkMode();
  const [menuOpen, setMenuOpen] = useState(false);
  const [comics, setComics] = useState([]);
  const [total, setTotal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [isMock, setIsMock] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  useEffect(() => {
    getComics()
      .then(({ comics, isMock, total }) => {
        setComics(comics);
        setIsMock(isMock);
        setTotal(total);
      })
      .catch(() => {
        setError(true);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const comicLabel = loading ? '… cómics' : error ? '— cómics' : `${total ?? comics.length} cómics`;

  return (
    <div className={styles.page}>
      {isMock && <MockBanner />}

      {/* ── NAV ── */}
      <header className={styles.nav}>
        <span className={styles.navWordmark}>
          <span className={styles.navV}>v</span>Comics
          <span className={styles.navDb}>DB</span>
        </span>
        <nav className={styles.navLinks}>
          <Link to="/" className={`${styles.navLink} ${styles.navLinkActive}`}>Inicio</Link>
          <Link to="/catalog" className={styles.navLink}>Catálogo</Link>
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
            <Link to="/" className={`${styles.mobileLink} ${styles.mobileLinkActive}`}>Inicio</Link>
            <Link to="/catalog" className={styles.mobileLink}>Catálogo</Link>
            <Link to="/collections" className={styles.mobileLink}>Colecciones</Link>
          </nav>
        )}
      </header>

      {/* ── HERO ── */}
      <HeroSection comicLabel={comicLabel} />

      {/* ── STATS ── */}
      <StatsBar
        stats={[
          { value: loading ? '…' : error ? '—' : `${total ?? comics.length}`, label: 'cómics en catálogo' },
          { value: '3+', label: 'editoriales' },
          { value: '1', label: 'coleccionista' },
        ]}
      />

      {/* ── FEATURES ── */}
      <FeatureSection
        id="features"
        title="Añade cómics en un clic"
        description="Sin perder tiempo catalogando. Un clic y ya está registrado en tu colección."
        reverse={false}
      />
      <FeatureSection
        title="Nunca pierdas la pista"
        description="Consulta tu colección en cualquier momento. Sin hojas de cálculo ni cuadernos."
        reverse={true}
      />
      <FeatureSection
        title="Conectado a tu biblioteca"
        description="Datos reales desde tu API Spring Boot. Siempre sincronizados y actualizados."
        reverse={false}
      />

      {/* ── SLIDER ── */}
      {comics.length > 0 && <ComicSlider comics={comics} />}

      {/* ── FOOTER ── */}
      <Footer />
    </div>
  );
}

export default Home;

