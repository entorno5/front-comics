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

export async function getCollections() {
  const response = await fetch(`${API_BASE_URL}/api/v1/collections`, {
    headers: authHeaders(),
  });
  if (!response.ok) {
    throw new Error(`Error ${response.status}: ${response.statusText}`);
  }
  return response.json();
}

export async function getCollectionsPage(page = 0, size = 25) {
  const params = new URLSearchParams({ page, size });
  const response = await fetch(`${API_BASE_URL}/api/v1/collections/page?${params}`, {
    headers: authHeaders(),
  });
  if (!response.ok) await throwApiError(response);
  return response.json();
}

export async function getCollection(id) {
  const response = await fetch(`${API_BASE_URL}/api/v1/collections/${id}`, {
    headers: authHeaders(),
  });
  if (!response.ok) {
    throw new Error(`Error ${response.status}: ${response.statusText}`);
  }
  return response.json();
}

export async function getCollectionComics(id) {
  const response = await fetch(`${API_BASE_URL}/api/v1/collections/${id}/comics`, {
    headers: authHeaders(),
  });
  if (!response.ok) {
    throw new Error(`Error ${response.status}: ${response.statusText}`);
  }
  return response.json();
}

export async function createCollection(data) {
  const response = await fetch(`${API_BASE_URL}/api/v1/collections`, {
    method: 'POST',
    headers: jsonHeaders(),
    body: JSON.stringify(data),
  });
  if (!response.ok) await throwApiError(response);
  return response.json();
}

export async function updateCollection(id, data) {
  const response = await fetch(`${API_BASE_URL}/api/v1/collections/${id}`, {
    method: 'PUT',
    headers: jsonHeaders(),
    body: JSON.stringify(data),
  });
  if (!response.ok) await throwApiError(response);
  return response.json();
}

export async function deleteCollection(id) {
  const response = await fetch(`${API_BASE_URL}/api/v1/collections/${id}`, {
    method: 'DELETE',
    headers: authHeaders(),
  });
  if (!response.ok) await throwApiError(response);
}
