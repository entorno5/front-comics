import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import styles from './HeroSection.module.css';

const STEPS = [
  { icon: '🔍', title: 'Explora el catálogo', body: 'Navega por todos los cómics publicados, filtra por título y consulta su detalle.' },
  { icon: '➕', title: 'Añade a tu colección', body: 'Marca los cómics que tienes con un clic. Indica cuántos ejemplares posees.' },
  { icon: '📚', title: 'Gestiona tus cómics', body: 'En "Mis cómics" tienes tu catálogo personal, con búsqueda y paginación.' },
  { icon: '🗂️', title: 'Sigue tus colecciones', body: 'Las colecciones se derivan de tus cómics: verás cada serie que tienes, cuántos números la forman y si sigue en curso.' },
  { icon: '📊', title: 'Estadísticas en Home', body: 'De un vistazo: total de cómics, colecciones y coleccionistas registrados en la plataforma.' },
];

function HeroSection({ comicLabel }) {
  const [open, setOpen] = useState(false);
  const closeRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <>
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
            <Link to="/catalog" className={styles.btnPrimary}>Ver mis cómics</Link>
            <button className={styles.btnGhost} onClick={() => setOpen(true)}>Cómo funciona</button>
          </div>
        </div>

        <div className={styles.visual} aria-hidden="true">
          <div className={styles.visualInner}>
            <span className={styles.visualEmoji}>📚</span>
            <span className={styles.visualLabel}>{comicLabel}</span>
          </div>
        </div>
      </section>

      {open && (
        <div className={styles.backdrop} role="dialog" aria-modal="true" aria-label="Cómo funciona" onClick={() => setOpen(false)}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <button ref={closeRef} className={styles.closeBtn} onClick={() => setOpen(false)} aria-label="Cerrar">✕</button>
            <h2 className={styles.modalTitle}>¿Cómo funciona?</h2>
            <p className={styles.modalSub}>Todo lo que puedes hacer en vComics.</p>
            <ol className={styles.stepList}>
              {STEPS.map((s) => (
                <li key={s.title} className={styles.step}>
                  <span className={styles.stepIcon}>{s.icon}</span>
                  <div>
                    <strong className={styles.stepTitle}>{s.title}</strong>
                    <p className={styles.stepBody}>{s.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}
    </>
  );
}

export default HeroSection;
