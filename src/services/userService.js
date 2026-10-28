import { getToken } from './authService';
import { throwApiError } from './apiError';

const API_BASE_URL = 'http://localhost:8080';

function authHeaders() {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function getUserCount() {
  const response = await fetch(`${API_BASE_URL}/api/v1/users/count`, {
    headers: authHeaders(),
  });
  if (!response.ok) throw new Error(`Error ${response.status}: ${response.statusText}`);
  return response.json();
}

export async function getUsersPage(page = 0, size = 20) {
  const params = new URLSearchParams({ page, size });
  const response = await fetch(`${API_BASE_URL}/api/v1/users?${params}`, {
    headers: authHeaders(),
  });
  if (!response.ok) await throwApiError(response);
  return response.json();
}

export async function updateUserStatus(id, active) {
  const action = active ? 'activate' : 'deactivate';
  const response = await fetch(`${API_BASE_URL}/api/v1/users/${encodeURIComponent(id)}/${action}`, {
    method: 'PATCH',
    headers: authHeaders(),
  });
  if (!response.ok) await throwApiError(response);
  return response.json();
}

export async function updateUserRoles(id, roles) {
  const response = await fetch(`${API_BASE_URL}/api/v1/users/${encodeURIComponent(id)}/roles`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify({ roles }),
  });
  if (!response.ok) await throwApiError(response);
  return response.json();
}
