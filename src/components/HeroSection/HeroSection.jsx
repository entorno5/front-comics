import { Link } from 'react-router-dom';
import styles from './HeroSection.module.css';

function HeroSection({ comicLabel }) {
  function handleHowItWorks() {
    document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <section className={styles.hero}>
      <div className={styles.content}>
        <span className={styles.tag}>Para coleccionistas</span>
        <h1 className={styles.headline}>
          Tu base de datos<br />
          <span className={styles.accent}>de cómics.</span>
        </h1>
        <p className={styles.sub}>
          Consulta, gestiona y explora tu colección.
          Conectado a una API Spring Boot con MongoDB.
        </p>
        <div className={styles.actions}>
          <Link to="/catalog" className={styles.btnPrimary}>Ver catálogo</Link>
          <button className={styles.btnGhost} onClick={handleHowItWorks}>Cómo funciona ↓</button>
        </div>
      </div>

      <div className={styles.visual} aria-hidden="true">
        <div className={styles.visualInner}>
          <span className={styles.visualEmoji}>📚</span>
          <span className={styles.visualLabel}>{comicLabel}</span>
        </div>
      </div>
    </section>
  );
}

export default HeroSection;
