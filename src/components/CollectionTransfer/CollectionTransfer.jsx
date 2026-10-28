import { useEffect, useRef, useState } from 'react';
import {
  exportCollectionCsv,
  exportCollectionJson,
  getCompleteMyCollection,
  importCollectionRecords,
  parseCollectionFile,
} from '../../services/collectionTransfer';
import styles from './CollectionTransfer.module.css';

function downloadFile(content, fileName, type) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// This project uses plain JavaScript components without runtime prop validation.
// eslint-disable-next-line react/prop-types
function CollectionTransfer({ onImported }) {
  const dialogRef = useRef(null);
  const triggerRef = useRef(null);
  const inputRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [parsedFile, setParsedFile] = useState(null);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(null);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  function openDialog() {
    dialogRef.current.showModal();
    setOpen(true);
  }

  function handleClose() {
    setOpen(false);
    triggerRef.current.focus();
  }

  async function handleExport(format) {
    setError('');
    setResult(null);
    setBusy(true);
    try {
      const comics = await getCompleteMyCollection();
      const date = new Date().toISOString().slice(0, 10);
      if (format === 'json') {
        downloadFile(exportCollectionJson(comics), `vcomics-copia-${date}.json`, 'application/json;charset=utf-8');
      } else {
        downloadFile(`\uFEFF${exportCollectionCsv(comics)}`, `vcomics-coleccion-${date}.csv`, 'text/csv;charset=utf-8');
      }
      setResult({ message: `${comics.length} títulos exportados correctamente.` });
    } catch (exportError) {
      setError(`No se pudo exportar la colección. ${exportError.message}`);
    } finally {
      setBusy(false);
    }
  }

  async function handleFileChange(event) {
    const file = event.target.files?.[0];
    setSelectedFile(null);
    setParsedFile(null);
    setResult(null);
    setError('');
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError('El archivo supera el límite de 5 MB.');
      event.target.value = '';
      return;
    }
    setBusy(true);
    try {
      const text = await file.text();
      const parsed = parseCollectionFile(text, file.name);
      setSelectedFile(file);
      setParsedFile(parsed);
    } catch (parseError) {
      setError(parseError.message);
      event.target.value = '';
    } finally {
      setBusy(false);
    }
  }

  async function handleImport() {
    if (!parsedFile?.valid.length) return;
    setBusy(true);
    setError('');
    setResult(null);
    setProgress({ current: 0, total: parsedFile.valid.length });
    try {
      const imported = await importCollectionRecords(parsedFile.valid, (current, total) => {
        setProgress({ current, total });
      });
      setResult({
        imported: imported.imported,
        unmatched: imported.unmatched,
        failed: imported.failed,
        invalid: parsedFile.invalid,
      });
      setSelectedFile(null);
      setParsedFile(null);
      if (inputRef.current) inputRef.current.value = '';
      if (imported.imported > 0) onImported();
    } catch (importError) {
      setError(`No se pudo completar la importación. ${importError.message}`);
    } finally {
      setBusy(false);
      setProgress(null);
    }
  }

  return (
    <>
      <div className={styles.toolbar}>
        <button
          ref={triggerRef}
          type="button"
          className={styles.secondaryButton}
          aria-haspopup="dialog"
          onClick={openDialog}
        >
          Importar y exportar
        </button>
      </div>
      <dialog
        ref={dialogRef}
        className={styles.dialog}
        aria-labelledby="collection-transfer-title"
        onCancel={(event) => {
          if (busy) event.preventDefault();
        }}
        onClose={handleClose}
      >
        <section className={styles.transfer}>
          <div className={styles.dialogHeader}>
            <h2 className={styles.title} id="collection-transfer-title">Importar y exportar</h2>
            <button
              type="button"
              className={styles.secondaryButton}
              onClick={() => dialogRef.current.close()}
              disabled={busy}
              autoFocus
            >
              Cerrar
            </button>
          </div>
      <div className={styles.transferHeader}>
        <div>
          <p className={styles.description}>
            Descarga una copia JSON o intercambia tu colección en CSV.
            La importación añade o actualiza unidades sin borrar otros cómics.
          </p>
        </div>
        <div className={styles.exportActions}>
          <button type="button" className={styles.secondaryButton} onClick={() => handleExport('csv')} disabled={busy}>
            Exportar CSV
          </button>
          <button type="button" className={styles.primaryButton} onClick={() => handleExport('json')} disabled={busy}>
            Descargar copia JSON
          </button>
        </div>
      </div>

      <div className={styles.importArea}>
        <label className={styles.fileLabel} htmlFor="collection-import-file">Archivo para importar</label>
        <input
          ref={inputRef}
          id="collection-import-file"
          className={styles.fileInput}
          type="file"
          accept=".csv,.json,text/csv,application/json"
          onChange={handleFileChange}
          disabled={busy}
        />
        <p className={styles.help}>
          CSV con <code>comicId</code> o con <code>title</code>, <code>number</code> y <code>publisher</code>;
          la copia JSON vComics también conserva el seguimiento de lectura.
        </p>
      </div>

      {parsedFile && (
        <div className={styles.preview} aria-live="polite">
          <p>
            <strong>{selectedFile?.name}</strong>: {parsedFile.valid.length} registro(s) válido(s)
            {parsedFile.invalid.length > 0 && ` y ${parsedFile.invalid.length} con errores`}.
          </p>
          {parsedFile.invalid.length > 0 && (
            <ul className={styles.issueList}>
              {parsedFile.invalid.slice(0, 5).map((issue) => (
                <li key={`${issue.row}-${issue.reason}`}>Fila {issue.row}: {issue.reason}</li>
              ))}
              {parsedFile.invalid.length > 5 && <li>Y {parsedFile.invalid.length - 5} fila(s) más con errores.</li>}
            </ul>
          )}
          <button
            type="button"
            className={styles.primaryButton}
            onClick={handleImport}
            disabled={busy || parsedFile.valid.length === 0}
          >
            Importar {parsedFile.valid.length} registro(s)
          </button>
        </div>
      )}

      {progress && (
        <p className={styles.message} role="status">
          Importando {progress.current} de {progress.total}…
        </p>
      )}
      {busy && !progress && <p className={styles.message} role="status">Preparando archivo…</p>}
      {error && <p className={styles.error} role="alert">{error}</p>}
      {result?.message && <p className={styles.success} role="status">{result.message}</p>}
      {result?.imported !== undefined && (
        <div className={styles.result} role="status">
          <p><strong>{result.imported}</strong> registro(s) importado(s) o actualizado(s).</p>
          {result.unmatched.length > 0 && (
            <p>No encontrados en el catálogo ({result.unmatched.length}): {result.unmatched
              .slice(0, 5).map((record) => `${record.title} #${record.number}`).join(', ')}
              {result.unmatched.length > 5 ? ` y ${result.unmatched.length - 5} más.` : '.'}
            </p>
          )}
          {result.failed.length > 0 && (
            <ul className={styles.issueList}>
              {result.failed.slice(0, 5).map((record, index) => (
                <li key={`${record.title}-${index}`}>{record.title} #{record.number}: {record.message}</li>
              ))}
            </ul>
          )}
          {result.invalid.length > 0 && <p>{result.invalid.length} fila(s) inválida(s) omitida(s).</p>}
        </div>
      )}
        </section>
      </dialog>
    </>
  );
}

export default CollectionTransfer;
