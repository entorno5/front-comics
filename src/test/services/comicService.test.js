import { describe, it, expect, vi, beforeEach } from 'vitest';
import { getComics } from '../../services/comicService';

const MOCK_COMICS = [
  { id: '1', title: 'Spider-Man', number: 1, publisher: 'Marvel', price: 3.99, description: 'Test' },
  { id: '2', title: 'Batman',     number: 1, publisher: 'DC',     price: 3.99, description: 'Test' },
];

describe('comicService', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe('getComics', () => {
    it('when backend returns paginated response with mock:false, expect comics array and isMock false', async () => {
      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ content: MOCK_COMICS, totalElements: 2, mock: false }),
      });

      const result = await getComics();

      expect(result.comics).toEqual(MOCK_COMICS);
      expect(result.comics).toHaveLength(2);
      expect(result.isMock).toBe(false);
    });

    it('when backend returns mock:true, expect isMock true', async () => {
      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ content: MOCK_COMICS, totalElements: 2, mock: true }),
      });

      const result = await getComics();

      expect(result.comics).toEqual(MOCK_COMICS);
      expect(result.isMock).toBe(true);
    });

    it('when backend returns plain array, expect comics array and isMock false', async () => {
      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(MOCK_COMICS),
      });

      const result = await getComics();

      expect(result.comics).toEqual(MOCK_COMICS);
      expect(result.isMock).toBe(false);
    });

    it('when backend returns empty content, expect empty comics array', async () => {
      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ content: [], totalElements: 0, mock: false }),
      });

      const result = await getComics();

      expect(result.comics).toEqual([]);
    });

    it('when response is not ok, expect error thrown with status', async () => {
      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
        statusText: 'Internal Server Error',
      });

      await expect(getComics()).rejects.toThrow('Error 500');
    });

    it('when fetch rejects (network error), expect error propagated', async () => {
      globalThis.fetch = vi.fn().mockRejectedValue(new Error('Network error'));

      await expect(getComics()).rejects.toThrow('Network error');
    });

    it('when called, expect correct URL used', async () => {
      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ content: [] }),
      });

      await getComics();

      expect(fetch).toHaveBeenCalledWith(
        'http://localhost:8080/api/v1/comics?page=0&size=8',
        expect.any(Object)
      );
    });
  });
});
