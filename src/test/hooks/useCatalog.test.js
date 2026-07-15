import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createElement } from 'react';
import { renderHook, render, act, waitFor, screen } from '@testing-library/react';
import { useCatalog } from '../../hooks/useCatalog';
import { DEFAULT_FILTERS } from '../../types/ComicFilters';
import * as comicService from '../../services/comicService';

// --- helpers ---
const makePage = (pageNum, totalPages = 3, totalElements = 42) => {
  const pageSize = totalElements % 20 === 0 ? 20 : (pageNum < totalPages - 1 ? 20 : totalElements % 20);
  return {
    content: Array.from({ length: pageNum < totalPages - 1 ? 20 : (totalElements % 20 || 20) }, (_, i) => ({
      id: `${pageNum * 20 + i}`,
      title: `Comic ${pageNum * 20 + i}`,
      number: i + 1,
      publisher: 'Marvel',
      price: 3.99,
    })),
    totalElements,
    totalPages,
    mock: true,
  };
};

// Stub IntersectionObserver — exposes a triggerIntersect helper
let observerCallback = null;
class FakeIntersectionObserver {
  constructor(cb) { observerCallback = cb; }
  observe() {}
  disconnect() { observerCallback = null; }
}

// Wrapper component que monta el sentinelRef en un nodo DOM real (sin JSX)
function SentinelWrapper({ onReady }) {
  const hook = useCatalog();
  onReady?.(hook);
  return createElement('div', { ref: hook.sentinelRef, 'data-testid': 'sentinel' });
}

describe('useCatalog', () => {
  let originalInnerHeight;

  beforeEach(() => {
    observerCallback = null;
    globalThis.IntersectionObserver = FakeIntersectionObserver;
    vi.spyOn(comicService, 'getComicsPage').mockResolvedValue(makePage(0));
    // Evita que el viewport-check dispare cargas extra (happy-dom tiene innerHeight > 0)
    originalInnerHeight = window.innerHeight;
    Object.defineProperty(window, 'innerHeight', { value: 0, configurable: true, writable: true });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    Object.defineProperty(window, 'innerHeight', { value: originalInnerHeight, configurable: true, writable: true });
  });

  it('when mounted, expect initial page 0 to load automatically', async () => {
    const { result } = renderHook(() => useCatalog());

    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(comicService.getComicsPage).toHaveBeenCalledWith(0, 20, DEFAULT_FILTERS);
    expect(result.current.comics).toHaveLength(20);
    expect(result.current.totalElements).toBe(42);
    expect(result.current.error).toBeNull();
  });

  it('when sentinel intersects and hasMore, expect next page to load', async () => {
    vi.spyOn(comicService, 'getComicsPage')
      .mockResolvedValueOnce(makePage(0))
      .mockResolvedValueOnce(makePage(1));

    let hookResult = null;
    render(createElement(SentinelWrapper, { onReady: (h) => { hookResult = h; } }));

    // Wait for initial page load
    await waitFor(() => expect(comicService.getComicsPage).toHaveBeenCalledTimes(1));

    // Trigger the IntersectionObserver callback
    act(() => {
      observerCallback?.([{ isIntersecting: true }]);
    });

    await waitFor(() => expect(comicService.getComicsPage).toHaveBeenCalledTimes(2));
  });

  it('when all pages loaded, expect hasMore to be false', async () => {
    vi.spyOn(comicService, 'getComicsPage')
      .mockResolvedValueOnce(makePage(0, 1, 20)); // 1 page total

    const { result } = renderHook(() => useCatalog());
    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.hasMore).toBe(false);
  });

  it('when getComicsPage throws, expect error state set', async () => {
    vi.spyOn(comicService, 'getComicsPage').mockRejectedValue(new Error('Error 503'));

    const { result } = renderHook(() => useCatalog());
    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.error).toBe('Error 503');
    expect(result.current.comics).toHaveLength(0);
  });

  it('when retry called after error, expect getComicsPage called again', async () => {
    vi.spyOn(comicService, 'getComicsPage')
      .mockRejectedValueOnce(new Error('Error 503'))
      .mockResolvedValueOnce(makePage(0));

    const { result } = renderHook(() => useCatalog());
    await waitFor(() => expect(result.current.error).toBe('Error 503'));

    act(() => { result.current.retry(); });
    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.error).toBeNull();
    expect(result.current.comics).toHaveLength(20);
  });

  it('when filters change, expect list to reset and reload from page 0', async () => {
    const filtersWithQ = { q: 'batman' };
    vi.spyOn(comicService, 'getComicsPage')
      .mockResolvedValueOnce(makePage(0))      // carga inicial sin filtro
      .mockResolvedValueOnce(makePage(0, 1, 2)); // carga con filtro (1 pág, 2 resultados)

    const { result, rerender } = renderHook(({ filters }) => useCatalog(filters), {
      initialProps: { filters: DEFAULT_FILTERS },
    });
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.comics).toHaveLength(20);

    // Cambiar filtros
    rerender({ filters: filtersWithQ });
    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(comicService.getComicsPage).toHaveBeenLastCalledWith(0, 20, filtersWithQ);
    expect(result.current.comics).toHaveLength(2);
    expect(result.current.totalElements).toBe(2);
  });

  it('when filters change, expect previous comics cleared before new load', async () => {
    vi.spyOn(comicService, 'getComicsPage')
      .mockResolvedValueOnce(makePage(0))
      .mockResolvedValueOnce(makePage(0, 1, 2));

    const { result, rerender } = renderHook(({ filters }) => useCatalog(filters), {
      initialProps: { filters: DEFAULT_FILTERS },
    });
    await waitFor(() => expect(result.current.loading).toBe(false));

    rerender({ filters: { q: 'xmen' } });

    // Inmediatamente después del cambio de filtro, la lista debe estar vacía
    expect(result.current.comics).toHaveLength(0);
    await waitFor(() => expect(result.current.loading).toBe(false));
  });
});
