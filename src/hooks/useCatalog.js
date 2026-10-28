import { useState, useEffect, useRef, useCallback } from 'react';
import { getComicsPage } from '../services/comicService';
import { DEFAULT_FILTERS } from '../types/ComicFilters';

const PAGE_SIZE = 20;

export function useCatalog(filters = DEFAULT_FILTERS, fetchFn = getComicsPage) {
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
  const fetchFnRef = useRef(fetchFn);
  const versionRef = useRef(0);

  filtersRef.current = filters;
  fetchFnRef.current = fetchFn;

  const filtersKey = JSON.stringify(filters) + fetchFn.name;

  const loadPage = useCallback(async (pageToLoad) => {
    if (loadingRef.current) return;
    loadingRef.current = true;
    setLoading(true);
    setError(null);
    const capturedVersion = versionRef.current;
    try {
      const data = await fetchFnRef.current(pageToLoad, PAGE_SIZE, filtersRef.current);
      if (capturedVersion !== versionRef.current) return;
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
      if (capturedVersion === versionRef.current) {
        loadingRef.current = false;
        setLoading(false);
      }
    }
  }, []);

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

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry.isIntersecting) return;
        if (loadingRef.current) return;
        if (totalPagesRef.current === null) return;
        if (pageRef.current >= totalPagesRef.current) return;
        loadPage(pageRef.current);
      },
      { threshold: 0.1 }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [loadPage]);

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

  const refresh = useCallback(() => {
    versionRef.current += 1;
    loadingRef.current = false;
    pageRef.current = 0;
    totalPagesRef.current = null;
    setComics([]);
    setPage(0);
    setTotalPages(null);
    setTotalElements(null);
    setError(null);
    loadPage(0);
  }, [loadPage]);

  const removeItem = useCallback((id) => {
    setComics((prev) => prev.filter((c) => c.id !== id));
    setTotalElements((prev) => (prev !== null ? prev - 1 : null));
  }, []);

  const hasMore = totalPages === null || page < totalPages;

  return { comics, totalElements, loading, error, hasMore, sentinelRef, retry, refresh, removeItem };
}
