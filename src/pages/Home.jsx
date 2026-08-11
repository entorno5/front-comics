import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import styles from './Home.module.css';
import { getMyComics } from '../services/myComicService';
import { getMyCollections } from '../services/myCollectionService';
import { getUserCount } from '../services/userService';
import PageNav from '../components/PageNav/PageNav';
import ComicSlider from '../components/ComicSlider/ComicSlider';
import MockBanner from '../components/MockBanner/MockBanner';
import HeroSection from '../components/HeroSection/HeroSection';
import StatsBar from '../components/StatsBar/StatsBar';
import Footer from '../components/Footer/Footer';

function Home() {
  const [comics, setComics] = useState([]);
  const [total, setTotal] = useState(null);
  const [collectionCount, setCollectionCount] = useState(null);
  const [userCount, setUserCount] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [isMock, setIsMock] = useState(false);

  useEffect(() => {
    Promise.all([getMyComics({ size: 8 }), getMyCollections(), getUserCount()])
      .then(([{ comics, isMock, total }, myCollections, count]) => {
        setComics(comics);
        setIsMock(isMock);
        setTotal(total);
        setCollectionCount(myCollections.length);
        setUserCount(count);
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
      <PageNav active="home" />

      {/* ── HERO ── */}
      <HeroSection comicLabel={comicLabel} />

      {/* ── STATS ── */}
      <StatsBar
        stats={[
          { value: loading ? '…' : error ? '—' : `${total ?? comics.length}`, label: 'cómics que tengo' },
          { value: loading ? '…' : error ? '—' : `${collectionCount ?? 0}`, label: 'colecciones' },
          { value: loading ? '…' : error ? '—' : `${userCount ?? 0}`, label: 'coleccionistas' },
        ]}
      />
      {/* ── SLIDER ── */}
      {comics.length > 0 && <ComicSlider comics={comics} />}
      {!loading && !error && comics.length === 0 && (
        <p className={styles.emptySlider}>
          Aún no tienes cómics. Explóralos en{' '}
          <Link to="/published/comics" className={styles.inlineLink}>Cómics publicados</Link>.
        </p>
      )}

      {/* ── FOOTER ── */}
      <Footer />
    </div>
  );
}

export default Home;
