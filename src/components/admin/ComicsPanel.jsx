import { useState, useEffect } from 'react';
import { getComicsPage, createComic, updateComic, deleteComic } from '../../services/comicService';
import { getCollections } from '../../services/collectionService';
import { comicImage } from '../../utils/comicImage';
import { useInfiniteList } from '../../hooks/useInfiniteList';
import styles from './adminPanel.module.css';

const EMPTY_FORM = {
  collectionName: '',
  title: '',
  number: '',
  publisher: '',
  price: '',
  description: '',
  publishedDate: '',
  imageUrl: '',
};

function ComicsPanel() {
  const {
    items: comics,
    loading,
    error: loadError,
    hasMore,
    sentinelRef,
    reload,
  } = useInfiniteList(getComicsPage);
  const [collections, setCollections] = useState([]);
  const [actionError, setActionError] = useState(null);
  const [editing, setEditing] = useState(null); // null | 'new' | ComicResponseDTO
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState(null);
  const [saving, setSaving] = useState(false);

  const error = actionError ?? loadError;

  // Todas las colecciones, para el select del formulario
  useEffect(() => {
    getCollections()
      .then(setCollections)
      .catch((err) => setActionError(err.message));
  }, []);

  function openCreate() {
    setForm(EMPTY_FORM);
    setFormError(null);
    setEditing('new');
  }

  function openEdit(comic) {
    setForm({
      collectionName: comic.collectionName ?? '',
      title: comic.title ?? '',
      number: String(comic.number ?? ''),
      publisher: comic.publisher ?? '',
      price: String(comic.price ?? ''),
      description: comic.description ?? '',
      publishedDate: comic.publishedDate ?? '',
      imageUrl: comic.imageUrl ?? '',
    });
    setFormError(null);
    setEditing(comic);
  }

  function closeModal() {
    setEditing(null);
  }

  function setField(name, value) {
    setForm((f) => ({ ...f, [name]: value }));
  }

  /** Al elegir colección, autocompleta título y editorial si están vacíos. */
  function handleCollectionChange(name) {
    const col = collections.find((c) => c.name === name);
    setForm((f) => ({
      ...f,
      collectionName: name,
      title: f.title || name,
      publisher: f.publisher || col?.publisher || '',
    }));
  }

  function buildPayload() {
    return {
      collectionName: form.collectionName,
      title: form.title.trim(),
      number: Number(form.number),
      publisher: form.publisher.trim(),
      price: Number(form.price),
      description: form.description,
      publishedDate: form.publishedDate || null,
      imageUrl: form.imageUrl.trim() || null,
    };
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.collectionName) {
      setFormError('Elige una colección.');
      return;
    }
    if (!form.title.trim() || !form.publisher.trim()) {
      setFormError('Título y editorial son obligatorios.');
      return;
    }
    if (!(Number(form.number) > 0)) {
      setFormError('El número debe ser mayor que 0.');
      return;
    }
    if (!(Number(form.price) > 0)) {
      setFormError('El precio debe ser mayor que 0.');
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      if (editing === 'new') {
        await createComic(buildPayload());
      } else {
        await updateComic(editing.id, buildPayload());
      }
      closeModal();
      reload();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(comic) {
    const ok = window.confirm(`¿Eliminar "${comic.title}" #${comic.number}?`);
    if (!ok) return;
    setActionError(null);
    try {
      await deleteComic(comic.id);
      reload();
    } catch (err) {
      setActionError(err.message);
    }
  }

  return (
    <div className={styles.panel}>
      {error && (
        <div className={styles.errorBanner} role="alert">
          <span>{error}</span>
          <button type="button" className={styles.errorClose} onClick={() => setActionError(null)} aria-label="Cerrar error">✕</button>
        </div>
      )}

      <div className={styles.toolbar}>
        <button type="button" className={styles.addBtn} onClick={openCreate}>
          + Nuevo cómic
        </button>
      </div>

      {loading && comics.length === 0 && (
        <div className={styles.spinner} role="status" aria-label="Cargando cómics">
          <span className={styles.spinnerDot} />
          <span className={styles.spinnerDot} />
          <span className={styles.spinnerDot} />
        </div>
      )}

      {!loading && comics.length === 0 && (
        <p className={styles.empty}>No hay cómics. Crea el primero.</p>
      )}

      {comics.length > 0 && (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th aria-label="Portada" />
                <th>Colección</th>
                <th>Nº</th>
                <th>Título</th>
                <th>Precio</th>
                <th>Fecha</th>
                <th aria-label="Acciones" />
              </tr>
            </thead>
            <tbody>
              {comics.map((comic) => (
                <tr key={comic.id}>
                  <td>
                    <img
                      className={styles.miniCover}
                      src={comicImage(comic.imageUrl)}
                      alt=""
                      loading="lazy"
                    />
                  </td>
                  <td className={styles.cellMuted}>{comic.collectionName}</td>
                  <td>#{comic.number}</td>
                  <td className={styles.cellStrong}>{comic.title}</td>
                  <td className={styles.cellMuted}>
                    {comic.price.toLocaleString('es-ES', { style: 'currency', currency: 'EUR' })}
                  </td>
                  <td className={styles.cellMuted}>
                    {comic.publishedDate &&
                      new Date(comic.publishedDate).toLocaleDateString('es-ES', { year: 'numeric', month: 'short' })}
                  </td>
                  <td>
                    <div className={styles.actions}>
                      <button type="button" className={styles.iconBtn} onClick={() => openEdit(comic)} aria-label={`Editar ${comic.title} #${comic.number}`}>✎</button>
                      <button type="button" className={styles.iconBtn} onClick={() => handleDelete(comic)} aria-label={`Eliminar ${comic.title} #${comic.number}`}>🗑</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Centinela del scroll infinito */}
      <div ref={sentinelRef} aria-hidden="true" />
      {loading && comics.length > 0 && (
        <div className={styles.spinner} role="status" aria-label="Cargando más cómics">
          <span className={styles.spinnerDot} />
          <span className={styles.spinnerDot} />
          <span className={styles.spinnerDot} />
        </div>
      )}
      {!hasMore && comics.length > 0 && (
        <p className={styles.empty}>No hay más cómics.</p>
      )}

      {editing !== null && (
        <div className={styles.overlay} onClick={closeModal}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            <h2 className={styles.modalTitle}>
              {editing === 'new' ? 'Nuevo cómic' : `Editar "${editing.title}" #${editing.number}`}
            </h2>
            <form className={styles.form} onSubmit={handleSubmit}>
              <div className={styles.field}>
                <label className={styles.label} htmlFor="comic-collection">Colección *</label>
                <select
                  id="comic-collection"
                  className={styles.select}
                  value={form.collectionName}
                  onChange={(e) => handleCollectionChange(e.target.value)}
                >
                  <option value="">— Elige una colección —</option>
                  {collections.map((col) => (
                    <option key={col.id} value={col.name}>{col.name}</option>
                  ))}
                </select>
              </div>
              <div className={styles.fieldRow}>
                <div className={styles.field}>
                  <label className={styles.label} htmlFor="comic-title">Título *</label>
                  <input
                    id="comic-title"
                    className={styles.input}
                    value={form.title}
                    onChange={(e) => setField('title', e.target.value)}
                  />
                </div>
                <div className={styles.field}>
                  <label className={styles.label} htmlFor="comic-number">Número *</label>
                  <input
                    id="comic-number"
                    className={styles.input}
                    type="number"
                    min="1"
                    value={form.number}
                    onChange={(e) => setField('number', e.target.value)}
                  />
                </div>
              </div>
              <div className={styles.fieldRow}>
                <div className={styles.field}>
                  <label className={styles.label} htmlFor="comic-publisher">Editorial *</label>
                  <input
                    id="comic-publisher"
                    className={styles.input}
                    value={form.publisher}
                    onChange={(e) => setField('publisher', e.target.value)}
                  />
                </div>
                <div className={styles.field}>
                  <label className={styles.label} htmlFor="comic-price">Precio (€) *</label>
                  <input
                    id="comic-price"
                    className={styles.input}
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={form.price}
                    onChange={(e) => setField('price', e.target.value)}
                  />
                </div>
              </div>
              <div className={styles.fieldRow}>
                <div className={styles.field}>
                  <label className={styles.label} htmlFor="comic-date">Fecha de publicación</label>
                  <input
                    id="comic-date"
                    className={styles.input}
                    type="date"
                    value={form.publishedDate}
                    onChange={(e) => setField('publishedDate', e.target.value)}
                  />
                </div>
              </div>
              <div className={styles.field}>
                <label className={styles.label} htmlFor="comic-image">URL de portada</label>
                <input
                  id="comic-image"
                  className={styles.input}
                  type="url"
                  placeholder="https://…"
                  value={form.imageUrl}
                  onChange={(e) => setField('imageUrl', e.target.value)}
                />
              </div>
              <div className={styles.field}>
                <label className={styles.label} htmlFor="comic-description">Descripción</label>
                <textarea
                  id="comic-description"
                  className={styles.textarea}
                  value={form.description}
                  onChange={(e) => setField('description', e.target.value)}
                />
              </div>

              {formError && <p className={styles.formError} role="alert">{formError}</p>}

              <div className={styles.formActions}>
                <button type="button" className={styles.cancelBtn} onClick={closeModal}>Cancelar</button>
                <button type="submit" className={styles.saveBtn} disabled={saving}>
                  {saving ? 'Guardando…' : 'Guardar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default ComicsPanel;
