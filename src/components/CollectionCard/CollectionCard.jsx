import { Link } from 'react-router-dom';
import styles from './CollectionCard.module.css';

function CollectionCard({ id, name, publisher, ongoingCollection, issueCount, published = false }) {
  return (
    <article className={styles.card}>
      <div className={styles.header}>
        <span className={styles.issueCount}>{issueCount} núms.</span>
        <h3 className={styles.name}>
          <Link to={published ? `/published/collections/${id}` : `/collections/${id}`} className={styles.nameLink}>{name}</Link>
        </h3>
        <span className={styles.publisher}>{publisher}</span>
      </div>
      <div className={styles.badges}>
        {ongoingCollection && (
          <span className={styles.badgeOngoing}>● En curso</span>
        )}
      </div>
    </article>
  );
}

export default CollectionCard;
