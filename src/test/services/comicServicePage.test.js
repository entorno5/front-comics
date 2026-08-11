import { describe, it, expect, vi, beforeEach } from 'vitest';
import { getComicsPage } from '../../services/comicService';

const MOCK_PAGE = {
  content: [
    { id: '1', title: 'Spider-Man', number: 1, publisher: 'Marvel', price: 3.99 },
    { id: '2', title: 'Batman',     number: 1, publisher: 'DC',     price: 3.99 },
  ],
  totalElements: 42,
  totalPages: 3,
  mock: true,
};

describe('comicService — getComicsPage', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('when backend returns page 0 with 20 items, expect correct shape', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(MOCK_PAGE),
    });

    const result = await getComicsPage(0, 20);

    expect(result.content).toEqual(MOCK_PAGE.content);
    expect(result.totalElements).toBe(42);
    expect(result.totalPages).toBe(3);
    expect(result.mock).toBe(true);
    expect(globalThis.fetch).toHaveBeenCalledWith(
      'http://localhost:8080/api/v1/comics?page=0&size=20',
      expect.any(Object)
    );
  });

  it('when called with page=2, expect URL to include page=2', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () =>
        Promise.resolve({ content: [], totalElements: 42, totalPages: 3, mock: false }),
    });

    await getComicsPage(2, 20);

    expect(globalThis.fetch).toHaveBeenCalledWith(
      'http://localhost:8080/api/v1/comics?page=2&size=20',
      expect.any(Object)
    );
  });

  it('when called with filters.q, expect URL to include q param', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ content: [], totalElements: 2, totalPages: 1, mock: false }),
    });

    await getComicsPage(0, 20, { q: 'spider' });

    expect(globalThis.fetch).toHaveBeenCalledWith(
      'http://localhost:8080/api/v1/comics?page=0&size=20&q=spider',
      expect.any(Object)
    );
  });

  it('when called with empty filters.q, expect URL without q param', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(MOCK_PAGE),
    });

    await getComicsPage(0, 20, { q: '' });

    expect(globalThis.fetch).toHaveBeenCalledWith(
      'http://localhost:8080/api/v1/comics?page=0&size=20',
      expect.any(Object)
    );
  });

  it('when response is not ok, expect error thrown with status', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 503,
      statusText: 'Service Unavailable',
    });

    await expect(getComicsPage(0, 20)).rejects.toThrow('Error 503');
  });

  it('when called without arguments, expect default page=0 and size=20', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(MOCK_PAGE),
    });

    await getComicsPage();

    expect(globalThis.fetch).toHaveBeenCalledWith(
      'http://localhost:8080/api/v1/comics?page=0&size=20',
      expect.any(Object)
    );
  });
});
