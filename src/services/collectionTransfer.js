import { getComicsPage } from './comicService';
import {
  addMyComic,
  getMyComicsPage,
  updateMyComic,
} from './myComicService';

const FORMAT_NAME = 'vcomics-collection';
const FORMAT_VERSION = 1;
const PAGE_SIZE = 100;
const MAX_IMPORT_ROWS = 5000;
const CSV_COLUMNS = [
  'comicId',
  'title',
  'number',
  'publisher',
  'units',
  'readingStatus',
  'readDate',
  'format',
  'condition',
  'notes',
];

function escapeCsvValue(value) {
  const text = value == null ? '' : String(value);
  const safeText = /^[\s]*[=+\-@]/.test(text) ? `'${text}` : text;
  return `"${safeText.replaceAll('"', '""')}"`;
}

function parseCsv(text) {
  const rows = [];
  let row = [];
  let value = '';
  let quoted = false;

  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];
    if (quoted) {
      if (character === '"' && text[index + 1] === '"') {
        value += '"';
        index += 1;
      } else if (character === '"') {
        quoted = false;
      } else {
        value += character;
      }
    } else if (character === '"' && value.length === 0) {
      quoted = true;
    } else if (character === ',') {
      row.push(value);
      value = '';
    } else if (character === '\n') {
      row.push(value.replace(/\r$/, ''));
      if (row.some((cell) => cell.trim() !== '')) rows.push(row);
      row = [];
      value = '';
    } else {
      value += character;
    }
  }

  if (quoted) throw new Error('El CSV contiene un campo entrecomillado sin cerrar.');
  row.push(value.replace(/\r$/, ''));
  if (row.some((cell) => cell.trim() !== '')) rows.push(row);
  if (rows.length === 0) throw new Error('El archivo CSV está vacío.');

  const headers = rows[0].map((header) => header.trim().replace(/^\uFEFF/, '').toLowerCase());
  if (!headers.includes('comicid') && !(headers.includes('title') && headers.includes('number'))) {
    throw new Error('El CSV debe incluir comicId o las columnas title y number.');
  }

  return rows.slice(1).map((cells, index) => {
    const values = Object.fromEntries(headers.map((header, cellIndex) => [
      header,
      (cells[cellIndex] ?? '').replace(/^'(?=[\s]*[=+\-@])/, ''),
    ]));
    return { ...values, _row: index + 2 };
  });
}

function asImportRows(text, fileName) {
  if (fileName.toLowerCase().endsWith('.csv')) return parseCsv(text);

  let backup;
  try {
    backup = JSON.parse(text);
  } catch {
    throw new Error('No se pudo leer el JSON. Comprueba que sea una copia válida.');
  }
  if (backup?.format !== FORMAT_NAME || backup?.version !== FORMAT_VERSION || !Array.isArray(backup.comics)) {
    throw new Error('El JSON no tiene un formato de copia vComics compatible.');
  }
  return backup.comics.map((comic, index) => ({
    ...comic,
    comicid: comic.comicId ?? comic.id ?? '',
    title: comic.title ?? '',
    number: comic.number ?? '',
    publisher: comic.publisher ?? '',
    _row: index + 1,
  }));
}

function validateRows(rows) {
  if (rows.length > MAX_IMPORT_ROWS) {
    throw new Error(`El archivo supera el límite de ${MAX_IMPORT_ROWS} registros.`);
  }

  const valid = [];
  const invalid = [];
  rows.forEach((row) => {
    const units = row.units === undefined || row.units === '' ? 1 : Number(row.units);
    const number = row.number === undefined || row.number === '' ? null : Number(row.number);
    const id = String(row.comicid ?? row.comicId ?? '').trim();
    const title = String(row.title ?? '').trim();
    const publisher = String(row.publisher ?? '').trim();
    const status = String(row.readingStatus ?? row.readingstatus ?? '').trim().toUpperCase();
    const readDate = String(row.readDate ?? row.readdate ?? '').trim();
    const format = String(row.format ?? '').trim();
    const condition = String(row.condition ?? '').trim();
    const notes = String(row.notes ?? '').trim();
    const rowNumber = row._row;

    let reason = '';
    if (!id && (!title || number === null || !publisher)) {
      reason = 'faltan el ID o los campos título, número y editorial para localizarlo';
    } else if (!Number.isInteger(units) || units < 1 || units > 100000) {
      reason = 'las unidades deben ser un número entero entre 1 y 100000';
    } else if (number !== null && (!Number.isFinite(number) || number <= 0)) {
      reason = 'el número del cómic no es válido';
    } else if (status && !['READ', 'PENDING'].includes(status)) {
      reason = 'el estado de lectura debe ser READ o PENDING';
    } else if (readDate && !isValidDate(readDate)) {
      reason = 'la fecha debe ser válida y tener el formato AAAA-MM-DD';
    } else if (format.length > 50 || condition.length > 50 || notes.length > 1000) {
      reason = 'el formato, estado o notas superan la longitud permitida';
    }

    const trackingData = {};
    if (Object.hasOwn(row, 'readingStatus') || Object.hasOwn(row, 'readingstatus')) {
      trackingData.readingStatus = status || 'PENDING';
    }
    if (Object.hasOwn(row, 'readDate') || Object.hasOwn(row, 'readdate')) {
      trackingData.readDate = readDate || null;
    }
    if (Object.hasOwn(row, 'format')) trackingData.format = format;
    if (Object.hasOwn(row, 'condition')) trackingData.condition = condition;
    if (Object.hasOwn(row, 'notes')) trackingData.notes = notes;

    if (reason) {
      invalid.push({ row: rowNumber, reason });
    } else {
      valid.push({
        comicId: id,
        title,
        number,
        publisher,
        units,
        ...trackingData,
        hasTrackingData: Object.keys(trackingData).length > 0,
      });
    }
  });
  return { valid, invalid };
}

function isValidDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year
    && date.getUTCMonth() === month - 1
    && date.getUTCDate() === day;
}

export function parseCollectionFile(text, fileName) {
  if (!fileName.toLowerCase().endsWith('.csv') && !fileName.toLowerCase().endsWith('.json')) {
    throw new Error('Selecciona un archivo CSV o JSON.');
  }
  return validateRows(asImportRows(text, fileName));
}

export function exportCollectionJson(comics, exportedAt = new Date()) {
  return JSON.stringify({
    format: FORMAT_NAME,
    version: FORMAT_VERSION,
    exportedAt: exportedAt.toISOString(),
    comics: comics.map((comic) => ({
      comicId: comic.id,
      title: comic.title,
      number: comic.number,
      publisher: comic.publisher,
      units: comic.units,
      readingStatus: comic.readingStatus ?? 'PENDING',
      readDate: comic.readDate || null,
      format: comic.format || '',
      condition: comic.condition || '',
      notes: comic.notes || '',
    })),
  }, null, 2);
}

export function exportCollectionCsv(comics) {
  const rows = [
    CSV_COLUMNS,
    ...comics.map((comic) => [
      comic.id,
      comic.title,
      comic.number,
      comic.publisher,
      comic.units,
      comic.readingStatus ?? 'PENDING',
      comic.readDate ?? '',
      comic.format ?? '',
      comic.condition ?? '',
      comic.notes ?? '',
    ]),
  ];
  return rows.map((row) => row.map(escapeCsvValue).join(',')).join('\r\n');
}

async function getAllPages(fetchPage) {
  const firstPage = await fetchPage(0, PAGE_SIZE);
  const allItems = [...(firstPage.content ?? [])];
  for (let page = 1; page < (firstPage.totalPages ?? 0); page += 1) {
    const nextPage = await fetchPage(page, PAGE_SIZE);
    allItems.push(...(nextPage.content ?? []));
  }
  return allItems;
}

export async function getCompleteMyCollection() {
  return getAllPages((page, size) => getMyComicsPage(page, size));
}

function normalizeText(value) {
  return String(value ?? '').trim().normalize('NFKC').toLocaleLowerCase();
}

function findCatalogComic(record, catalog) {
  if (record.comicId) {
    const byId = catalog.find((comic) => comic.id === record.comicId);
    if (byId) return byId;
  }
  return catalog.find((comic) =>
    normalizeText(comic.title) === normalizeText(record.title)
    && Number(comic.number) === Number(record.number)
    && normalizeText(comic.publisher) === normalizeText(record.publisher)
  );
}

function trackingPayload(record) {
  return {
    ...(record.readingStatus ? { readingStatus: record.readingStatus } : {}),
    ...(Object.hasOwn(record, 'readDate') ? { readDate: record.readDate || null } : {}),
    ...(Object.hasOwn(record, 'format') ? { format: record.format } : {}),
    ...(Object.hasOwn(record, 'condition') ? { condition: record.condition } : {}),
    ...(Object.hasOwn(record, 'notes') ? { notes: record.notes } : {}),
  };
}

export async function importCollectionRecords(records, onProgress = () => {}) {
  const [catalog, owned] = await Promise.all([
    getAllPages((page, size) => getComicsPage(page, size)),
    getCompleteMyCollection(),
  ]);
  const ownedIds = new Set(owned.map((comic) => comic.id));
  const results = { imported: 0, unmatched: [], failed: [] };

  for (let index = 0; index < records.length; index += 1) {
    const record = records[index];
    const comic = findCatalogComic(record, catalog);
    if (!comic) {
      results.unmatched.push(record);
      onProgress(index + 1, records.length);
      continue;
    }

    try {
      const details = trackingPayload(record);
      if (!ownedIds.has(comic.id)) {
        await addMyComic(comic.id, record.units);
        ownedIds.add(comic.id);
        results.imported += 1;
        if (record.hasTrackingData) {
          try {
            await updateMyComic(comic.id, { units: record.units, ...details });
          } catch (error) {
            results.failed.push({
              title: record.title || comic.title,
              number: record.number || comic.number,
              message: `Se añadió a la colección, pero no se pudo guardar el seguimiento: ${error.message}`,
            });
          }
        }
      } else {
        await updateMyComic(comic.id, { units: record.units, ...details });
        results.imported += 1;
      }
    } catch (error) {
      results.failed.push({
        title: record.title || comic.title,
        number: record.number || comic.number,
        message: error.message,
      });
    }
    onProgress(index + 1, records.length);
  }
  return results;
}
