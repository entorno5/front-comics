import { getToken } from './authService';
import { throwApiError } from './apiError';

const API_BASE_URL = 'http://localhost:8080';

function authHeaders() {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

function jsonHeaders() {
  return { 'Content-Type': 'application/json', ...authHeaders() };
}

function normalize(uc) {
  return {
    ...uc.comic,
    units: uc.units,
    readingStatus: uc.readingStatus ?? 'PENDING',
    readDate: uc.readDate ?? '',
    format: uc.format ?? '',
    condition: uc.condition ?? '',
    notes: uc.notes ?? '',
  };
}

export async function getMyComicsPage(page = 0, size = 20, filters = {}) {
  const params = new URLSearchParams({ page, size });
  if (filters.q) params.set('q', filters.q);
  const response = await fetch(`${API_BASE_URL}/api/v1/my/comics?${params}`, {
    headers: authHeaders(),
  });
  if (!response.ok) throw new Error(`Error ${response.status}: ${response.statusText}`);
  const data = await response.json();
  return { ...data, content: data.content.map(normalize) };
}

export async function getMyComics({ page = 0, size = 8 } = {}) {
  const params = new URLSearchParams({ page, size });
  const response = await fetch(`${API_BASE_URL}/api/v1/my/comics?${params}`, {
    headers: authHeaders(),
  });
  if (!response.ok) throw new Error(`Error ${response.status}: ${response.statusText}`);
  const data = await response.json();
  const comics = (data.content ?? []).map(normalize);
  const isMock = data.mock === true;
  return { comics, isMock, total: data.totalElements ?? comics.length };
}

export async function getMyComicIds() {
  const params = new URLSearchParams({ page: 0, size: 500 });
  const response = await fetch(`${API_BASE_URL}/api/v1/my/comics?${params}`, {
    headers: authHeaders(),
  });
  if (!response.ok) throw new Error(`Error ${response.status}: ${response.statusText}`);
  const data = await response.json();
  return new Set((data.content ?? []).map((uc) => uc.comic?.id ?? uc.id));
}

export async function getMyComic(comicId) {
  const response = await fetch(`${API_BASE_URL}/api/v1/my/comics/${comicId}`, {
    headers: authHeaders(),
  });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Error ${response.status}: ${response.statusText}`);
  const data = await response.json();
  return normalize(data);
}

export async function addMyComic(comicId, units = 1) {
  const response = await fetch(`${API_BASE_URL}/api/v1/my/comics/${comicId}`, {
    method: 'POST',
    headers: jsonHeaders(),
    body: JSON.stringify({ units }),
  });
  if (!response.ok) await throwApiError(response);
  return response.json();
}

export async function updateMyComic(comicId, details) {
  const response = await fetch(`${API_BASE_URL}/api/v1/my/comics/${comicId}`, {
    method: 'PATCH',
    headers: jsonHeaders(),
    body: JSON.stringify(details),
  });
  if (!response.ok) await throwApiError(response);
  return response.json();
}

export async function deleteMyComic(comicId) {
  const response = await fetch(`${API_BASE_URL}/api/v1/my/comics/${comicId}`, {
    method: 'DELETE',
    headers: authHeaders(),
  });
  if (!response.ok) await throwApiError(response);
}
