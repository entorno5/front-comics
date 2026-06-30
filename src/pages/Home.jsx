import { useEffect, useState } from 'react';
import styles from './Home.module.css';
import { getComics } from '../services/comicService';
import { useDarkMode } from '../hooks/useDarkMode';
import ComicSlider from '../components/ComicSlider/ComicSlider';
import MockBanner from '../components/MockBanner/MockBanner';
import HeroSection from '../components/HeroSection/HeroSection';
import StatsBar from '../components/StatsBar/StatsBar';
import FeatureSection from '../components/FeatureSection/FeatureSection';
import Footer from '../components/Footer/Footer';

function Home() {
  const [dark, setDark] = useDarkMode();
  const [comics, setComics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [isMock, setIsMock] = useState(false);

  useEffect(() => {
    getComics()
      .then(({ comics, isMock }) => {
        setComics(comics);
        setIsMock(isMock);
      })
      .catch(() => {
        setError(true);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const comicLabel = loading ? '… cómics' : error ? '— cómics' : `${comics.length} cómics`;

  return (
    <div className={styles.page}>
      {isMock && <MockBanner />}

      {/* ── NAV ── */}
      <header className={styles.nav}>
        <span className={styles.navWordmark}>
          <span className={styles.navV}>v</span>comics
          <span className={styles.navDb}>DB</span>
        </span>
        <button
          className={styles.themeToggle}
          onClick={() => setDark((d) => !d)}
          aria-label={dark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
        >
          {dark ? '☀' : '☾'}
        </button>
      </header>

      {/* ── HERO ── */}
      <HeroSection comicLabel={comicLabel} />

      {/* ── STATS ── */}
      <StatsBar
        stats={[
          { value: loading ? '…' : error ? '—' : `${comics.length}`, label: 'cómics en catálogo' },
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

