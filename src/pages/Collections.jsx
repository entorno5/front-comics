import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getCollections } from '../services/collectionService';
import { getMyCollections } from '../services/myCollectionService';
import PageNav from '../components/PageNav/PageNav';
import CollectionCard from '../components/CollectionCard/CollectionCard';
import styles from './Collections.module.css';

function Collections({ published = false }) {
  const [collections, setCollections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    (published ? getCollections() : getMyCollections())
      .then(setCollections)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [published]);

  return (
    <div className={styles.page}>
      <PageNav active={published ? 'published-collections' : 'collections'} />

      {/* ── HERO ── */}
      <section className={styles.hero}>
        <h1 className={styles.title}>{published ? 'Colecciones publicadas' : 'Mis colecciones'}</h1>
        {!loading && !error && (
          <p className={styles.subtitle}>
            <span className={styles.count}>{collections.length}</span>{' '}
            {published ? 'series publicadas' : 'series en tu colección'}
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
          published ? (
            <p className={styles.empty}>No hay colecciones publicadas aún.</p>
          ) : (
            <p className={styles.empty}>
              Aún no tienes colecciones. Añade cómics desde{' '}
              <Link to="/published/comics" className={styles.inlineLink}>Cómics publicados</Link>.
            </p>
          )
        )}

        {!loading && !error && collections.length > 0 && (
          <div className={styles.grid} data-testid="collections-grid">
            {collections.map((col) => (
              <CollectionCard
                key={col.id}
                id={col.id}
                name={col.name}
                publisher={col.publisher}
                ongoingCollection={col.ongoingCollection}
                issueCount={col.issueCount}
                published={published}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default Collections;
