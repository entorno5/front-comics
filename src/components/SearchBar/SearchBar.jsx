import { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import styles from './SearchBar.module.css';

function SearchBar() {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState('');
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const inputRef = useRef(null);

  // Sincroniza el valor del input con el parámetro q de la URL
  useEffect(() => {
    setValue(searchParams.get('q') ?? '');
  }, [searchParams]);

  // Foca el input al abrirse
  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  function handleKeyDown(e) {
    if (e.key === 'Escape') setOpen(false);
  }

  function handleSubmit(e) {
    e.preventDefault();
    const q = value.trim();
    navigate(q ? `/published/comics?q=${encodeURIComponent(q)}` : '/published/comics');
    setOpen(false);
  }

  return (
    <div className={styles.searchBar} data-testid="search-bar">
      <button
        className={styles.toggle}
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? 'Cerrar búsqueda' : 'Buscar cómics'}
        aria-expanded={open}
      >
        🔍
      </button>
      {open && (
        <form className={styles.form} onSubmit={handleSubmit} role="search">
          <input
            ref={inputRef}
            type="search"
            className={styles.input}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Buscar cómics..."
            aria-label="Buscar cómics por nombre"
          />
          <button type="submit" className={styles.submitBtn} aria-label="Buscar">
            →
          </button>
        </form>
      )}
    </div>
  );
}

export default SearchBar;
