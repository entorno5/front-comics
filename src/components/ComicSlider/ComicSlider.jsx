import { useEffect, useRef, useState } from 'react';
import ComicCard from '../ComicCard/ComicCard';
import styles from './ComicSlider.module.css';

const CARD_WIDTH = 240;
const GAP = 16;
const STEP = CARD_WIDTH + GAP;

function ComicSlider({ comics }) {
  const [index, setIndex] = useState(0);
  const [maxIndex, setMaxIndex] = useState(0);
  const [dragging, setDragging] = useState(false);
  const viewportRef = useRef(null);
  const dragRef = useRef({ active: false, startX: 0, startIndex: 0 });

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    const compute = () => {
      const visible = Math.floor((el.clientWidth + GAP) / STEP);
      const max = Math.max(0, comics.length - visible);
      setMaxIndex(max);
      setIndex((i) => Math.min(i, max));
    };

    compute();
    const ro = new ResizeObserver(compute);
    ro.observe(el);
    return () => ro.disconnect();
  }, [comics.length]);

  const prev = () => setIndex((i) => Math.max(0, i - 1));
  const next = () => setIndex((i) => Math.min(maxIndex, i + 1));

  const onMouseDown = (e) => {
    dragRef.current = { active: true, startX: e.clientX, startIndex: index };
    setDragging(true);
  };
  const onMouseMove = (e) => {
    if (!dragRef.current.active) return;
    const delta = dragRef.current.startX - e.clientX;
    const steps = Math.round(delta / STEP);
    const next = Math.max(0, Math.min(maxIndex, dragRef.current.startIndex + steps));
    setIndex(next);
  };
  const onMouseUp = () => {
    dragRef.current.active = false;
    setDragging(false);
  };

  return (
    <section className={styles.section}>
      <div className={styles.header}>
        <h2 className={styles.heading}>Mis cómics</h2>
        <div className={styles.controls}>
          <button
            className={styles.arrow}
            onClick={prev}
            disabled={index === 0}
            aria-label="Anterior"
          >
            ←
          </button>
          <button
            className={styles.arrow}
            onClick={next}
            disabled={index >= maxIndex}
            aria-label="Siguiente"
          >
            →
          </button>
        </div>
      </div>

      <div
        className={styles.viewport}
        ref={viewportRef}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onMouseLeave={onMouseUp}
        style={{ cursor: dragging ? 'grabbing' : 'grab' }}
      >
        <div
          className={styles.track}
          style={{ transform: `translateX(-${index * STEP}px)`, userSelect: 'none' }}
        >
          {comics.map((comic) => (
            <ComicCard
              key={comic.id}
              id={comic.id}
              title={comic.title}
              number={comic.number}
              publisher={comic.publisher}
              price={comic.price}
              description={comic.description}
              publishedDate={comic.publishedDate}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export default ComicSlider;
