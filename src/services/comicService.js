import { getToken } from './authService';

const API_BASE_URL = 'http://localhost:8080';

function authHeaders() {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function getComics() {
  const response = await fetch(`${API_BASE_URL}/api/v1/comics?page=0&size=8`, {
    headers: authHeaders(),
  });
  if (!response.ok) {
    throw new Error(`Error ${response.status}: ${response.statusText}`);
  }
  const data = await response.json();
  const comics = Array.isArray(data) ? data : (data.content ?? []);
  const isMock = data.mock === true;
  const total = data.totalElements ?? comics.length;
  return { comics, isMock, total };
}

export async function getComicsPage(page = 0, size = 20, filters = {}) {
  const params = new URLSearchParams({ page, size });
  if (filters.q) params.set('q', filters.q);
  const response = await fetch(`${API_BASE_URL}/api/v1/comics?${params}`, {
    headers: authHeaders(),
  });
  if (!response.ok) {
    throw new Error(`Error ${response.status}: ${response.statusText}`);
  }
  return response.json(); // { content, totalElements, totalPages, mock }
}
