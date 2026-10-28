import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useCatalog } from '../hooks/useCatalog';
import { searchParamsToFilters } from '../types/ComicFilters';
import { getComicsPage } from '../services/comicService';
import { getMyComicsPage, addMyComic, deleteMyComic, getMyComicIds } from '../services/myComicService';
import PageNav from '../components/PageNav/PageNav';
import ComicCard from '../components/ComicCard/ComicCard';
import CollectionTransfer from '../components/CollectionTransfer/CollectionTransfer';
import styles from './Catalog.module.css';

function Catalog({ published = false }) {
  const [searchParams] = useSearchParams();
  const filters = searchParamsToFilters(searchParams);

  const fetchFn = published ? getComicsPage : getMyComicsPage;
  const {
    comics, totalElements, loading, error, hasMore, sentinelRef, retry, refresh, removeItem,
  } = useCatalog(filters, fetchFn);

  // En modo publicados: Set de IDs de comics que el usuario ya tiene
  const [myComicIds, setMyComicIds] = useState(new Set());

  useEffect(() => {
    if (!published) return;
    getMyComicIds().then(setMyComicIds).catch(() => {});
  }, [published]);

  async function handleAdd(comicId) {
    try {
      await addMyComic(comicId);
      setMyComicIds((prev) => new Set([...prev, comicId]));
    } catch {
      // error silencioso — el usuario puede reintentar desde el detalle
    }
  }

  async function handleRemove(comicId) {
    try {
      await deleteMyComic(comicId);
      if (published) {
        setMyComicIds((prev) => {
          const next = new Set(prev);
          next.delete(comicId);
          return next;
        });
      } else {
        removeItem(comicId);
      }
    } catch {
      // error silencioso
    }
  }

  return (
    <div className={styles.page}>
      <PageNav active={published ? 'published-comics' : 'catalog'} />

      {/* ── HEADER ── */}
      <section className={styles.hero}>
        <div>
          <h1 className={styles.title}>
            {filters.q
              ? `Resultados para "${filters.q}"`
              : published ? 'Cómics publicados' : 'Mis cómics'}
          </h1>
          {totalElements !== null && (
            <p className={styles.subtitle}>
              <span className={styles.count}>{totalElements}</span>{' '}
              {published ? 'cómics publicados' : 'cómics en tu colección'}
            </p>
          )}
        </div>
        {!published && <CollectionTransfer onImported={() => (refresh ?? retry)()} />}
      </section>

      {/* ── GRID ── */}
      <main className={styles.main}>
        {comics.length > 0 && (
          <div className={styles.grid} data-testid="comics-grid">
            {comics.map((comic) => (
              <ComicCard
                key={comic.id}
                id={comic.id}
                title={comic.title}
                number={comic.number}
                publisher={comic.publisher}
                price={comic.price}
                description={comic.description}
                publishedDate={comic.publishedDate}
                units={published ? undefined : comic.units}
                inMyCollection={published ? myComicIds.has(comic.id) : undefined}
                onAdd={published ? () => handleAdd(comic.id) : undefined}
                onRemove={published
                  ? () => handleRemove(comic.id)
                  : () => handleRemove(comic.id)}
                published={published}
              />
            ))}
          </div>
        )}

        <div ref={sentinelRef} className={styles.sentinel} aria-hidden="true" />

        {loading && (
          <div className={styles.spinner} role="status" aria-label="Cargando cómics">
            <span className={styles.spinnerDot} />
            <span className={styles.spinnerDot} />
            <span className={styles.spinnerDot} />
          </div>
        )}

        {error && !loading && (
          <div className={styles.error} role="alert">
            <p>No se pudo cargar la página. {error}</p>
            <button className={styles.retryBtn} onClick={retry}>Reintentar</button>
          </div>
        )}

        {comics.length === 0 && !loading && !error && filters.q && (
          <p className={styles.endMessage}>
            No se encontraron cómics para &ldquo;{filters.q}&rdquo;
          </p>
        )}

        {comics.length === 0 && !loading && !error && !filters.q && (
          published ? (
            <p className={styles.endMessage}>No hay cómics publicados aún.</p>
          ) : (
            <p className={styles.endMessage}>
              Aún no tienes cómics. Márcalos desde{' '}
              <Link to="/published/comics" className={styles.inlineLink}>Cómics publicados</Link>.
            </p>
          )
        )}

        {!hasMore && !loading && !error && comics.length > 0 && (
          <p className={styles.endMessage}>
            {published
              ? 'Has llegado al final del catálogo 🎉'
              : 'Has llegado al final de tus cómics 🎉'}
          </p>
        )}
      </main>
    </div>
  );
}

export default Catalog;
