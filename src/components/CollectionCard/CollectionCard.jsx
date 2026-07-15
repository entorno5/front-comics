import styles from './CollectionCard.module.css';

function CollectionCard({ name, publisher, ongoingCollection, wantToComplete, issueCount }) {
  return (
    <article className={styles.card}>
      <div className={styles.header}>
        <span className={styles.issueCount}>{issueCount} núms.</span>
        <h3 className={styles.name}>{name}</h3>
        <span className={styles.publisher}>{publisher}</span>
      </div>
      {(ongoingCollection || wantToComplete) && (
        <div className={styles.badges}>
          {ongoingCollection && (
            <span className={styles.badgeOngoing}>● En curso</span>
          )}
          {wantToComplete && (
            <span className={styles.badgeComplete}>★ Por completar</span>
          )}
        </div>
      )}
    </article>
  );
}

export default CollectionCard;
