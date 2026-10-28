import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getComic } from '../services/comicService';
import { addMyComic, deleteMyComic, updateMyComic, getMyComic } from '../services/myComicService';
import { comicImage } from '../utils/comicImage';
import PageNav from '../components/PageNav/PageNav';
import styles from './ComicDetail.module.css';

const EMPTY_TRACKING = {
  readingStatus: 'PENDING',
  readDate: '',
  format: '',
  condition: '',
  notes: '',
};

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
  const [trackingDraft, setTrackingDraft] = useState(EMPTY_TRACKING);
  const [trackingError, setTrackingError] = useState(null);
  const [trackingSaved, setTrackingSaved] = useState(false);
  const [savingTracking, setSavingTracking] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError(null);
    Promise.all([getComic(id), getMyComic(id)])
      .then(([c, myComic]) => {
        setComic(c);
        if (myComic) {
          setInMyCollection(true);
          setUnits(myComic.units ?? 1);
          const savedTracking = {
            readingStatus: myComic.readingStatus ?? 'PENDING',
            readDate: myComic.readDate ?? '',
            format: myComic.format ?? '',
            condition: myComic.condition ?? '',
            notes: myComic.notes ?? '',
          };
          setTrackingDraft(savedTracking);
        } else {
          setInMyCollection(false);
          setTrackingDraft(EMPTY_TRACKING);
        }
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleAdd() {
    try {
      const addedComic = await addMyComic(id);
      setInMyCollection(true);
      setUnits(1);
      setTrackingDraft({
        readingStatus: addedComic?.readingStatus ?? 'PENDING',
        readDate: addedComic?.readDate ?? '',
        format: addedComic?.format ?? '',
        condition: addedComic?.condition ?? '',
        notes: addedComic?.notes ?? '',
      });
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
      await updateMyComic(id, { units: n });
      setUnits(n);
      setEditingUnits(false);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleSaveTracking(event) {
    event.preventDefault();
    setTrackingError(null);
    setTrackingSaved(false);
    setSavingTracking(true);
    try {
      const saved = await updateMyComic(id, {
        units,
        ...trackingDraft,
        readDate: trackingDraft.readingStatus === 'READ' ? trackingDraft.readDate || null : null,
      });
      const savedTracking = {
        readingStatus: saved?.readingStatus ?? trackingDraft.readingStatus,
        readDate: saved?.readDate ?? (trackingDraft.readingStatus === 'READ' ? trackingDraft.readDate : ''),
        format: saved?.format ?? trackingDraft.format,
        condition: saved?.condition ?? trackingDraft.condition,
        notes: saved?.notes ?? trackingDraft.notes,
      };
      setTrackingDraft(savedTracking);
      setTrackingSaved(true);
    } catch (err) {
      setTrackingError(err.message);
    } finally {
      setSavingTracking(false);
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
                    <form className={styles.trackingForm} onSubmit={handleSaveTracking}>
                      <h2 className={styles.trackingTitle}>Seguimiento del ejemplar</h2>
                      <label className={styles.trackingField}>
                        Estado de lectura
                        <select
                          value={trackingDraft.readingStatus}
                          onChange={(e) => setTrackingDraft({ ...trackingDraft, readingStatus: e.target.value })}
                        >
                          <option value="PENDING">Pendiente</option>
                          <option value="READ">Leído</option>
                        </select>
                      </label>
                      <label className={styles.trackingField}>
                        Fecha de lectura
                        <input
                          type="date"
                          value={trackingDraft.readDate}
                          disabled={trackingDraft.readingStatus !== 'READ'}
                          onChange={(e) => setTrackingDraft({ ...trackingDraft, readDate: e.target.value })}
                        />
                      </label>
                      <label className={styles.trackingField}>
                        Formato
                        <input
                          type="text"
                          maxLength="50"
                          value={trackingDraft.format}
                          placeholder="Por ejemplo, grapa o digital"
                          onChange={(e) => setTrackingDraft({ ...trackingDraft, format: e.target.value })}
                        />
                      </label>
                      <label className={styles.trackingField}>
                        Estado de conservación
                        <select
                          value={trackingDraft.condition}
                          onChange={(e) => setTrackingDraft({ ...trackingDraft, condition: e.target.value })}
                        >
                          <option value="">Sin especificar</option>
                          <option value="EXCELLENT">Excelente</option>
                          <option value="GOOD">Bueno</option>
                          <option value="FAIR">Regular</option>
                          <option value="POOR">Deficiente</option>
                        </select>
                      </label>
                      <label className={styles.trackingField}>
                        Notas personales
                        <textarea
                          maxLength="1000"
                          rows="3"
                          value={trackingDraft.notes}
                          onChange={(e) => setTrackingDraft({ ...trackingDraft, notes: e.target.value })}
                        />
                      </label>
                      {trackingError && <p className={styles.trackingError} role="alert">{trackingError}</p>}
                      {trackingSaved && <p className={styles.trackingSuccess} role="status">Seguimiento guardado.</p>}
                      <button type="submit" className={styles.saveBtn} disabled={savingTracking}>
                        {savingTracking ? 'Guardando…' : 'Guardar seguimiento'}
                      </button>
                    </form>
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
