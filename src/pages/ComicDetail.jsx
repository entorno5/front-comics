import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getComic } from '../services/comicService';
import { addMyComic, deleteMyComic, updateMyComic, getMyComic } from '../services/myComicService';
import { comicImage } from '../utils/comicImage';
import PageNav from '../components/PageNav/PageNav';
import styles from './ComicDetail.module.css';

function ComicDetail({ published = false }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [comic, setComic] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  // Estado del usuario para este cómic
  const [inMyCollection, setInMyCollection] = useState(false);
  const [units, setUnits] = useState(1);
  const [editingUnits, setEditingUnits] = useState(false);
  const [unitsInput, setUnitsInput] = useState('1');

  useEffect(() => {
    setLoading(true);
    setError(null);
    Promise.all([getComic(id), getMyComic(id)])
      .then(([c, myComic]) => {
        setComic(c);
        if (myComic) {
          setInMyCollection(true);
          setUnits(myComic.units ?? 1);
        } else {
          setInMyCollection(false);
        }
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleAdd() {
    try {
      await addMyComic(id);
      setInMyCollection(true);
      setUnits(1);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleRemove() {
    try {
      await deleteMyComic(id);
      setInMyCollection(false);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleSaveUnits() {
    const n = parseInt(unitsInput, 10);
    if (!n || n < 1) return;
    try {
      await updateMyComic(id, n);
      setUnits(n);
      setEditingUnits(false);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className={styles.page}>
      <PageNav active={published ? 'published-comics' : 'catalog'} />

      <main className={styles.main}>
        <button type="button" className={styles.backLink} onClick={() => navigate(-1)}>
          ← Volver
        </button>

        {loading && (
          <div className={styles.spinner} role="status" aria-label="Cargando cómic">
            <span className={styles.spinnerDot} />
            <span className={styles.spinnerDot} />
            <span className={styles.spinnerDot} />
          </div>
        )}

        {error && !loading && (
          <div className={styles.error} role="alert">
            <p>No se pudo cargar el cómic. {error}</p>
          </div>
        )}

        {!loading && !error && comic && (
          <article className={styles.detail}>
            <img
              className={styles.cover}
              src={comicImage(comic.imageUrl)}
              alt={`Portada de ${comic.title} #${comic.number}`}
            />
            <div className={styles.info}>
              <div className={styles.titleRow}>
                <h1 className={styles.title}>{comic.title}</h1>
                <span className={styles.number}>#{String(comic.number).padStart(3, '0')}</span>
              </div>
              <p className={styles.meta}>
                <span className={styles.publisher}>{comic.publisher}</span>
                {comic.publishedDate && (
                  <>
                    {' · '}
                    {new Date(comic.publishedDate).toLocaleDateString('es-ES', {
                      year: 'numeric',
                      month: 'short',
                    })}
                  </>
                )}
              </p>

              {/* Acciones de mi colección */}
              <div className={styles.myCollectionRow}>
                {inMyCollection ? (
                  <>
                    {editingUnits ? (
                      <span className={styles.unitsEdit}>
                        <input
                          type="number"
                          min="1"
                          className={styles.unitsInput}
                          value={unitsInput}
                          onChange={(e) => setUnitsInput(e.target.value)}
                          autoFocus
                        />
                        <button type="button" className={styles.saveBtn} onClick={handleSaveUnits}>Guardar</button>
                        <button type="button" className={styles.cancelBtn} onClick={() => setEditingUnits(false)}>Cancelar</button>
                      </span>
                    ) : (
                      <button
                        type="button"
                        className={styles.unitsBtn}
                        onClick={() => { setUnitsInput(String(units)); setEditingUnits(true); }}
                      >
                        {units} ud. — editar
                      </button>
                    )}
                    <button type="button" className={styles.removeBtn} onClick={handleRemove}>
                      Quitar de mi colección
                    </button>
                  </>
                ) : (
                  <button type="button" className={styles.addBtn} onClick={handleAdd}>
                    + Añadir a mi colección
                  </button>
                )}
              </div>

              {comic.description && <p className={styles.description}>{comic.description}</p>}

              <dl className={styles.facts}>
                <div className={styles.fact}>
                  <dt>Precio</dt>
                  <dd>{comic.price.toLocaleString('es-ES', { style: 'currency', currency: 'EUR' })}</dd>
                </div>
                <div className={styles.fact}>
                  <dt>Colección</dt>
                  <dd>
                    {comic.collectionId ? (
                      <Link
                        to={published ? `/published/collections/${comic.collectionId}` : `/collections/${comic.collectionId}`}
                        className={styles.collectionLink}
                      >
                        {comic.collectionName}
                      </Link>
                    ) : (
                      comic.collectionName
                    )}
                  </dd>
                </div>
              </dl>
            </div>
          </article>
        )}
      </main>
    </div>
  );
}

export default ComicDetail;
