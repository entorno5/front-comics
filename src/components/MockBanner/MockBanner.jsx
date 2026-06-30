import styles from './MockBanner.module.css';

function MockBanner() {
  return (
    <div className={styles.badge} role="status" aria-live="polite">
      <span className={styles.dot} aria-hidden="true" />
      <span className={styles.label}>DEMO</span>
      <span className={styles.text}>datos de prueba</span>
    </div>
  );
}

export default MockBanner;
