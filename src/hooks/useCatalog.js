import { useState, useEffect, useRef, useCallback } from 'react';
import { getComicsPage } from '../services/comicService';
import { DEFAULT_FILTERS } from '../types/ComicFilters';

const PAGE_SIZE = 20;

export function useCatalog(filters = DEFAULT_FILTERS) {
  const [comics, setComics] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(null);
  const [totalElements, setTotalElements] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const sentinelRef = useRef(null);
  const loadingRef = useRef(false);
  const pageRef = useRef(0);
  const totalPagesRef = useRef(null);
  const filtersRef = useRef(filters);
  const versionRef = useRef(0);

  // Mantiene filtersRef actualizado sin disparar efectos
  filtersRef.current = filters;

  // Clave estable para detectar cambios de filtros
  const filtersKey = JSON.stringify(filters);

  const loadPage = useCallback(async (pageToLoad) => {
    if (loadingRef.current) return;
    loadingRef.current = true;
    setLoading(true);
    setError(null);
    const capturedVersion = versionRef.current;
    try {
      const data = await getComicsPage(pageToLoad, PAGE_SIZE, filtersRef.current);
      if (capturedVersion !== versionRef.current) return; // resultado obsoleto
      setComics((prev) => pageToLoad === 0 ? data.content : [...prev, ...data.content]);
      setTotalPages(data.totalPages);
      setTotalElements(data.totalElements);
      totalPagesRef.current = data.totalPages;
      pageRef.current = pageToLoad + 1;
      setPage(pageToLoad + 1);
    } catch (err) {
      if (capturedVersion !== versionRef.current) return;
      setError(err.message ?? 'Error desconocido');
    } finally {
      loadingRef.current = false;
      if (capturedVersion === versionRef.current) setLoading(false);
    }
  }, []);

  // Cuando los filtros cambian: nueva versión, reset de estado y carga desde página 0
  useEffect(() => {
    versionRef.current += 1;
    setComics([]);
    setPage(0);
    setTotalPages(null);
    setTotalElements(null);
    setError(null);
    pageRef.current = 0;
    totalPagesRef.current = null;
    loadingRef.current = false;
    loadPage(0);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtersKey]);

  // IntersectionObserver sobre el elemento centinela
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry.isIntersecting) return;
        if (loadingRef.current) return;
        if (totalPagesRef.current === null) return; // carga inicial aún no terminó
        if (pageRef.current >= totalPagesRef.current) return;
        loadPage(pageRef.current);
      },
      { threshold: 0.1 }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [loadPage]);

  // Comprobación manual del viewport tras cada carga
  // (el observer no re-dispara si el sentinel ya estaba en pantalla)
  useEffect(() => {
    if (loadingRef.current) return;
    if (totalPagesRef.current === null) return;
    if (pageRef.current >= totalPagesRef.current) return;
    const sentinel = sentinelRef.current;
    if (!sentinel) return;
    const rect = sentinel.getBoundingClientRect();
    if (rect.top < window.innerHeight) {
      loadPage(pageRef.current);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [comics, loadPage]);

  const retry = useCallback(() => {
    loadPage(pageRef.current);
  }, [loadPage]);

  const hasMore = totalPages === null || page < totalPages;

  return { comics, totalElements, loading, error, hasMore, sentinelRef, retry };
}
