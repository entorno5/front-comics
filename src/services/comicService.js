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

export async function getComics() {
  const params = new URLSearchParams({ page: 0, size: 8 });
  const response = await fetch(`${API_BASE_URL}/api/v1/comics?${params}`, {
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
  return response.json();
}

export async function getComic(id) {
  const response = await fetch(`${API_BASE_URL}/api/v1/comics/${id}`, {
    headers: authHeaders(),
  });
  if (!response.ok) {
    throw new Error(`Error ${response.status}: ${response.statusText}`);
  }
  return response.json();
}

export async function createComic(data) {
  const response = await fetch(`${API_BASE_URL}/api/v1/comics`, {
    method: 'POST',
    headers: jsonHeaders(),
    body: JSON.stringify(data),
  });
  if (!response.ok) await throwApiError(response);
  return response.json();
}

export async function updateComic(id, data) {
  const response = await fetch(`${API_BASE_URL}/api/v1/comics/${id}`, {
    method: 'PUT',
    headers: jsonHeaders(),
    body: JSON.stringify(data),
  });
  if (!response.ok) await throwApiError(response);
  return response.json();
}

export async function deleteComic(id) {
  const response = await fetch(`${API_BASE_URL}/api/v1/comics/${id}`, {
    method: 'DELETE',
    headers: authHeaders(),
  });
  if (!response.ok) await throwApiError(response);
}
