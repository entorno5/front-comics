import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getCollection, getCollectionComics } from '../services/collectionService';
import { getMyComicIds, addMyComic, deleteMyComic } from '../services/myComicService';
import PageNav from '../components/PageNav/PageNav';
import IssueRow from '../components/IssueRow/IssueRow';
import styles from './CollectionDetail.module.css';

function CollectionDetail({ published = false }) {
  const { id } = useParams();
  const [collection, setCollection] = useState(null);
  const [comics, setComics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [myComicIds, setMyComicIds] = useState(new Set());

  useEffect(() => {
    setLoading(true);
    setError(null);
    Promise.all([getCollection(id), getCollectionComics(id), getMyComicIds()])
      .then(([col, issues, comicIds]) => {
        setCollection(col);
        setComics(issues);
        setMyComicIds(comicIds);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleToggleComic(comicId) {
    try {
      if (myComicIds.has(comicId)) {
        await deleteMyComic(comicId);
        setMyComicIds((prev) => {
          const next = new Set(prev);
          next.delete(comicId);
          return next;
        });
      } else {
        await addMyComic(comicId);
        setMyComicIds((prev) => new Set([...prev, comicId]));
      }
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className={styles.page}>
      <PageNav active={published ? 'published-collections' : 'collections'} />

      <main className={styles.main}>
        <Link to={published ? '/published/collections' : '/collections'} className={styles.backLink}>
          {published ? '← Colecciones publicadas' : '← Mis colecciones'}
        </Link>

        {loading && (
          <div className={styles.spinner} role="status" aria-label="Cargando colección">
            <span className={styles.spinnerDot} />
            <span className={styles.spinnerDot} />
            <span className={styles.spinnerDot} />
          </div>
        )}

        {error && !loading && (
          <div className={styles.error} role="alert">
            <p>No se pudo cargar la colección. {error}</p>
          </div>
        )}

        {!loading && !error && collection && (
          <>
            <header className={styles.header}>
              <div className={styles.headerTop}>
                <h1 className={styles.name}>{collection.name}</h1>
                <span className={styles.issueCount}>{collection.issueCount} núms.</span>
              </div>
              <div className={styles.headerMeta}>
                <span className={styles.publisher}>{collection.publisher}</span>
                {collection.ongoingCollection && (
                  <span className={styles.badgeOngoing}>● En curso</span>
                )}
              </div>
              {collection.description && (
                <p className={styles.description}>{collection.description}</p>
              )}
            </header>

            <h2 className={styles.sectionTitle}>Ejemplares</h2>
            {comics.length === 0 && (
              <p className={styles.empty}>Esta colección aún no tiene ejemplares.</p>
            )}
            <div className={styles.issueList} data-testid="issue-list">
              {comics.map((comic) => (
                <IssueRow
                  key={comic.id}
                  id={comic.id}
                  number={comic.number}
                  title={comic.title}
                  publishedDate={comic.publishedDate}
                  price={comic.price}
                  imageUrl={comic.imageUrl}
                  owned={myComicIds.has(comic.id)}
                  onToggleOwned={() => handleToggleComic(comic.id)}
                />
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );
}

export default CollectionDetail;
