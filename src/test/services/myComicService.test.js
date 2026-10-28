import { beforeEach, describe, expect, it, vi } from 'vitest';
import { updateMyComic } from '../../services/myComicService';

describe('myComicService', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('when updating a comic, expect personal tracking details sent to the API', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ readingStatus: 'READ' }),
    });

    const details = {
      units: 2,
      readingStatus: 'READ',
      readDate: '2024-06-15',
      format: 'Tapa dura',
      condition: 'GOOD',
      notes: 'Primera lectura',
    };

    await updateMyComic('comic-1', details);

    expect(fetch).toHaveBeenCalledWith(
      'http://localhost:8080/api/v1/my/comics/comic-1',
      expect.objectContaining({
        method: 'PATCH',
        body: JSON.stringify(details),
      })
    );
  });
});
