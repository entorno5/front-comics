import styles from './FeatureSection.module.css';

function FeatureSection({ title, description, reverse = false, id }) {
  return (
    <section id={id} className={`${styles.section} ${reverse ? styles.reverse : ''}`}>
      <div className={styles.text}>
        <h2 className={styles.title}>{title}</h2>
        <p className={styles.desc}>{description}</p>
      </div>
      <div className={styles.image} aria-hidden="true">
        <div className={styles.placeholder}>
          <span className={styles.placeholderIcon}>📖</span>
        </div>
      </div>
    </section>
  );
}

export default FeatureSection;
