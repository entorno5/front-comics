import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  exportCollectionCsv,
  exportCollectionJson,
  importCollectionRecords,
  parseCollectionFile,
} from '../../services/collectionTransfer';
import { getComicsPage } from '../../services/comicService';
import { addMyComic, getMyComicsPage, updateMyComic } from '../../services/myComicService';

vi.mock('../../services/comicService', () => ({
  getComicsPage: vi.fn(),
}));

vi.mock('../../services/myComicService', () => ({
  addMyComic: vi.fn(),
  getMyComicsPage: vi.fn(),
  updateMyComic: vi.fn(),
}));

const COMICS = [
  {
    id: 'comic-1',
    title: 'Spider-Man, "A new start"',
    number: 1,
    publisher: 'Marvel',
    units: 2,
    readingStatus: 'READ',
    readDate: '2025-03-10',
    format: 'Tapa dura',
    condition: 'GOOD',
    notes: 'Primera línea\nsegunda línea',
  },
];

describe('collectionTransfer', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('when exporting CSV, expect quoted commas, quotes and line breaks preserved after parsing', () => {
    const csv = exportCollectionCsv(COMICS);
    const parsed = parseCollectionFile(csv, 'collection.csv');

    expect(parsed.invalid).toEqual([]);
    expect(parsed.valid).toHaveLength(1);
    expect(parsed.valid[0]).toMatchObject({
      comicId: 'comic-1',
      title: 'Spider-Man, "A new start"',
      publisher: 'Marvel',
      units: 2,
      readingStatus: 'READ',
      readDate: '2025-03-10',
      notes: 'Primera línea\nsegunda línea',
    });
  });

  it('when exporting JSON, expect a versioned backup with personal tracking data', () => {
    const json = exportCollectionJson(COMICS, new Date('2025-03-12T10:00:00.000Z'));

    expect(JSON.parse(json)).toEqual({
      format: 'vcomics-collection',
      version: 1,
      exportedAt: '2025-03-12T10:00:00.000Z',
      comics: [{
        comicId: 'comic-1',
        title: 'Spider-Man, "A new start"',
        number: 1,
        publisher: 'Marvel',
        units: 2,
        readingStatus: 'READ',
        readDate: '2025-03-10',
        format: 'Tapa dura',
        condition: 'GOOD',
        notes: 'Primera línea\nsegunda línea',
      }],
    });
    expect(parseCollectionFile(json, 'backup.json').valid[0]).toMatchObject({
      comicId: 'comic-1',
      readingStatus: 'READ',
      readDate: '2025-03-10',
      format: 'Tapa dura',
      condition: 'GOOD',
      notes: 'Primera línea\nsegunda línea',
    });
  });

  it('when parsing CSV, expect invalid rows reported without discarding valid rows', () => {
    const parsed = parseCollectionFile(
      'comicId,title,number,publisher,units\ncomic-1,Batman,1,DC,2\ncomic-2,Flash,2,DC,0',
      'collection.csv'
    );

    expect(parsed.valid).toHaveLength(1);
    expect(parsed.invalid).toEqual([{
      row: 3,
      reason: 'las unidades deben ser un número entero entre 1 y 100000',
    }]);
  });

  it('when parsing CSV with an invalid date, expect the row rejected before import', () => {
    const parsed = parseCollectionFile(
      'comicId,title,number,publisher,units,readingStatus,readDate\ncomic-1,Batman,1,DC,1,READ,2025-02-31',
      'collection.csv'
    );

    expect(parsed.valid).toEqual([]);
    expect(parsed.invalid[0].reason).toContain('fecha debe ser válida');
  });

  it('when importing records, expect existing units updated and new matching comic added', async () => {
    getComicsPage.mockResolvedValue({
      content: [
        { id: 'comic-1', title: 'Batman', number: 1, publisher: 'DC' },
        { id: 'comic-2', title: 'Batman', number: 2, publisher: 'DC' },
      ],
      totalPages: 1,
    });
    getMyComicsPage.mockResolvedValue({
      content: [{ id: 'comic-1', units: 1 }],
      totalPages: 1,
    });
    updateMyComic.mockResolvedValue({});
    addMyComic.mockResolvedValue({});

    const result = await importCollectionRecords([
      { comicId: 'comic-1', units: 3, readingStatus: 'READ', hasTrackingData: true },
      { title: 'Batman', number: 2, publisher: 'DC', units: 1, hasTrackingData: false },
      { title: 'Missing', number: 4, publisher: 'DC', units: 1, hasTrackingData: false },
    ]);

    expect(result.imported).toBe(2);
    expect(result.unmatched).toHaveLength(1);
    expect(result.failed).toEqual([]);
    expect(updateMyComic).toHaveBeenCalledWith('comic-1', { units: 3, readingStatus: 'READ' });
    expect(addMyComic).toHaveBeenCalledWith('comic-2', 1);
  });

  it('when tracking update fails after adding a comic, expect partial success reported accurately', async () => {
    getComicsPage.mockResolvedValue({
      content: [{ id: 'comic-2', title: 'Batman', number: 2, publisher: 'DC' }],
      totalPages: 1,
    });
    getMyComicsPage.mockResolvedValue({ content: [], totalPages: 0 });
    addMyComic.mockResolvedValue({});
    updateMyComic.mockRejectedValue(new Error('Error de seguimiento'));

    const result = await importCollectionRecords([{
      title: 'Batman',
      number: 2,
      publisher: 'DC',
      units: 1,
      readingStatus: 'READ',
      hasTrackingData: true,
    }]);

    expect(result.imported).toBe(1);
    expect(result.failed).toEqual([{
      title: 'Batman',
      number: 2,
      message: 'Se añadió a la colección, pero no se pudo guardar el seguimiento: Error de seguimiento',
    }]);
  });
});
