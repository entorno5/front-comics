import styles from './ComicCard.module.css';

function ComicCard({ title, number, publisher, price, description }) {
  return (
    <article className={styles.card}>
      <span className={styles.badge}>#{number}</span>
      <h3 className={styles.title}>{title}</h3>
      <span className={styles.publisher}>{publisher}</span>
      {description && <p className={styles.description}>{description}</p>}
      <span className={styles.price}>
        {price.toLocaleString('es-ES', { style: 'currency', currency: 'EUR' })}
      </span>
    </article>
  );
}

export default ComicCard;
