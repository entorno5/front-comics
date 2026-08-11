import { Link } from 'react-router-dom';
import styles from './ComicCard.module.css';

function ComicCard({
  id, title, number, publisher, price, description, publishedDate,
  units, inMyCollection, onAdd, onRemove, published = false,
}) {
  return (
    <article className={styles.card}>
      <span className={styles.badge}>#{number}</span>
      <h3 className={styles.title}>
        <Link
          to={published && !inMyCollection ? `/published/comics/${id}` : `/comics/${id}`}
          className={styles.titleLink}
        >{title}</Link>
      </h3>
      <span className={styles.publisher}>{publisher}</span>
      {description && <p className={styles.description}>{description}</p>}
      {publishedDate && (
        <span className={styles.publishedDate}>
          {new Date(publishedDate).toLocaleDateString('es-ES', { year: 'numeric', month: 'short' })}
        </span>
      )}
      <span className={styles.price}>
        {price.toLocaleString('es-ES', { style: 'currency', currency: 'EUR' })}
      </span>

      {/* Modo "Mis cómics": muestra unidades y botón quitar */}
      {units !== undefined && (
        <div className={styles.myComicRow}>
          <span className={styles.units}>{units} ud.</span>
          <button type="button" className={styles.removeBtn} onClick={() => onRemove?.()}>
            Quitar
          </button>
        </div>
      )}

      {/* Modo "Cómics publicados": botón añadir/quitar */}
      {units === undefined && (onAdd || onRemove) && (
        inMyCollection ? (
          <button type="button" className={styles.inCollectionBtn} onClick={() => onRemove?.()}>
            ✓ En mi colección
          </button>
        ) : (
          <button type="button" className={styles.addBtn} onClick={() => onAdd?.()}>
            + Añadir
          </button>
        )
      )}
    </article>
  );
}

export default ComicCard;
