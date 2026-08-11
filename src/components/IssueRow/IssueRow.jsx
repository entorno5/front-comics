import { Link } from 'react-router-dom';
import { comicImage } from '../../utils/comicImage';
import styles from './IssueRow.module.css';

function IssueRow({ id, number, title, publishedDate, price, imageUrl, owned, onToggleOwned }) {
  return (
    <article className={styles.row}>
      <Link to={`/comics/${id}`} className={styles.link}>
        <img
          className={styles.cover}
          src={comicImage(imageUrl)}
          alt={`Portada de ${title} #${number}`}
          loading="lazy"
        />
        <div className={styles.info}>
          <span className={styles.issueTitle}>
            <span className={styles.number}>#{String(number).padStart(3, '0')}</span> · {title}
          </span>
          <span className={styles.meta}>
            {publishedDate &&
              new Date(publishedDate).toLocaleDateString('es-ES', { year: 'numeric', month: 'short' })}
            {publishedDate && ' · '}
            {price.toLocaleString('es-ES', { style: 'currency', currency: 'EUR' })}
          </span>
        </div>
      </Link>
      <label className={styles.ownedLabel}>
        <input
          type="checkbox"
          className={styles.ownedCheck}
          checked={!!owned}
          onChange={() => onToggleOwned?.()}
        />
        Lo tengo
      </label>
    </article>
  );
}

export default IssueRow;
