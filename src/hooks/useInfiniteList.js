import { useState, useEffect, useRef, useCallback } from 'react';

/**
 * Scroll infinito genérico sobre un endpoint paginado.
 * `fetchPage(page, size)` debe devolver { content, totalElements, totalPages }
 * y ser una referencia estable (useCallback o función de módulo).
 * Réplica simplificada del patrón de useCatalog, sin filtros.
 */
export function useInfiniteList(fetchPage, pageSize = 25) {
  const [items, setItems] = useState([]);
  const [totalElements, setTotalElements] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [hasMore, setHasMore] = useState(true);
  const sentinelRef = useRef(null);
  const loadingRef = useRef(false);
  const pageRef = useRef(0);
  const totalPagesRef = useRef(null);
  const versionRef = useRef(0);

  const loadPage = useCallback(async (pageToLoad) => {
    if (loadingRef.current) return;
    loadingRef.current = true;
    setLoading(true);
    setError(null);
    const capturedVersion = versionRef.current;
    try {
      const data = await fetchPage(pageToLoad, pageSize);
      if (capturedVersion !== versionRef.current) return; // resultado obsoleto
      setItems((prev) => (pageToLoad === 0 ? data.content : [...prev, ...data.content]));
      setTotalElements(data.totalElements);
      totalPagesRef.current = data.totalPages;
      pageRef.current = pageToLoad + 1;
      setHasMore(pageToLoad + 1 < data.totalPages);
    } catch (err) {
      if (capturedVersion !== versionRef.current) return;
      setError(err.message ?? 'Error desconocido');
    } finally {
      loadingRef.current = false;
      if (capturedVersion === versionRef.current) setLoading(false);
    }
  }, [fetchPage, pageSize]);

  /** Vacía la lista y recarga desde la página 0 (para usar tras crear/editar/borrar). */
  const reload = useCallback(() => {
    versionRef.current += 1;
    setItems([]);
    setTotalElements(null);
    setHasMore(true);
    setError(null);
    pageRef.current = 0;
    totalPagesRef.current = null;
    loadingRef.current = false;
    loadPage(0);
  }, [loadPage]);

  useEffect(() => {
    reload();
  }, [reload]);

  // IntersectionObserver sobre el elemento centinela
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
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

  // Comprobación manual tras cada carga: si el sentinel ya está en pantalla,
  // el observer no re-dispara y hay que pedir la siguiente página a mano.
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
  }, [items, loadPage]);

  return { items, totalElements, loading, error, hasMore, sentinelRef, reload };
}
