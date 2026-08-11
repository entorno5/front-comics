import { useState } from 'react';
import {
  getCollectionsPage,
  createCollection,
  updateCollection,
  deleteCollection,
} from '../../services/collectionService';
import { useInfiniteList } from '../../hooks/useInfiniteList';
import styles from './adminPanel.module.css';

const EMPTY_FORM = {
  name: '',
  publisher: '',
  description: '',
  ongoingCollection: false,
};

function CollectionsPanel() {
  const {
    items: collections,
    loading,
    error: loadError,
    hasMore,
    sentinelRef,
    reload,
  } = useInfiniteList(getCollectionsPage);
  const [actionError, setActionError] = useState(null);
  const [editing, setEditing] = useState(null); // null | 'new' | CollectionResponseDTO
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState(null);
  const [saving, setSaving] = useState(false);

  const error = actionError ?? loadError;

  function openCreate() {
    setForm(EMPTY_FORM);
    setFormError(null);
    setEditing('new');
  }

  function openEdit(col) {
    setForm({
      name: col.name,
      publisher: col.publisher ?? '',
      description: col.description ?? '',
      ongoingCollection: Boolean(col.ongoingCollection),
    });
    setFormError(null);
    setEditing(col);
  }

  function closeModal() {
    setEditing(null);
  }

  function setField(name, value) {
    setForm((f) => ({ ...f, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim() || !form.publisher.trim()) {
      setFormError('Nombre y editorial son obligatorios.');
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      if (editing === 'new') {
        await createCollection(form);
      } else {
        await updateCollection(editing.id, form);
      }
      closeModal();
      reload();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(col) {
    const ok = window.confirm(`¿Eliminar la colección "${col.name}"?`);
    if (!ok) return;
    setActionError(null);
    try {
      await deleteCollection(col.id);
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
          + Nueva colección
        </button>
      </div>

      {loading && collections.length === 0 && (
        <div className={styles.spinner} role="status" aria-label="Cargando colecciones">
          <span className={styles.spinnerDot} />
          <span className={styles.spinnerDot} />
          <span className={styles.spinnerDot} />
        </div>
      )}

      {!loading && collections.length === 0 && (
        <p className={styles.empty}>No hay colecciones. Crea la primera.</p>
      )}

      {collections.length > 0 && (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Editorial</th>
                <th>Núms.</th>
                <th>En curso</th>
                <th aria-label="Acciones" />
              </tr>
            </thead>
            <tbody>
              {collections.map((col) => (
                <tr key={col.id}>
                  <td className={styles.cellStrong}>{col.name}</td>
                  <td className={styles.cellMuted}>{col.publisher}</td>
                  <td>{col.issueCount}</td>
                  <td>{col.ongoingCollection ? 'Sí' : 'No'}</td>
                  <td>
                    <div className={styles.actions}>
                      <button type="button" className={styles.iconBtn} onClick={() => openEdit(col)} aria-label={`Editar ${col.name}`}>✎</button>
                      <button type="button" className={styles.iconBtn} onClick={() => handleDelete(col)} aria-label={`Eliminar ${col.name}`}>🗑</button>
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
      {loading && collections.length > 0 && (
        <div className={styles.spinner} role="status" aria-label="Cargando más colecciones">
          <span className={styles.spinnerDot} />
          <span className={styles.spinnerDot} />
          <span className={styles.spinnerDot} />
        </div>
      )}
      {!hasMore && collections.length > 0 && (
        <p className={styles.empty}>No hay más colecciones.</p>
      )}

      {editing !== null && (
        <div className={styles.overlay} onClick={closeModal}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            <h2 className={styles.modalTitle}>
              {editing === 'new' ? 'Nueva colección' : `Editar "${editing.name}"`}
            </h2>
            <form className={styles.form} onSubmit={handleSubmit}>
              <div className={styles.field}>
                <label className={styles.label} htmlFor="col-name">Nombre *</label>
                <input
                  id="col-name"
                  className={styles.input}
                  value={form.name}
                  onChange={(e) => setField('name', e.target.value)}
                />
              </div>
              <div className={styles.field}>
                <label className={styles.label} htmlFor="col-publisher">Editorial *</label>
                <input
                  id="col-publisher"
                  className={styles.input}
                  value={form.publisher}
                  onChange={(e) => setField('publisher', e.target.value)}
                />
              </div>
              <div className={styles.field}>
                <label className={styles.label} htmlFor="col-description">Descripción</label>
                <textarea
                  id="col-description"
                  className={styles.textarea}
                  value={form.description}
                  onChange={(e) => setField('description', e.target.value)}
                />
              </div>
              <label className={styles.checkboxLabel}>
                <input
                  type="checkbox"
                  checked={form.ongoingCollection}
                  onChange={(e) => setField('ongoingCollection', e.target.checked)}
                />
                En curso (sigue publicándose)
              </label>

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

export default CollectionsPanel;
