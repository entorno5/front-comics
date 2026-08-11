import { getToken } from './authService';

const API_BASE_URL = 'http://localhost:8080';

function authHeaders() {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function getUserCount() {
  const response = await fetch(`${API_BASE_URL}/api/v1/users?page=0&size=1`, {
    headers: authHeaders(),
  });
  if (!response.ok) throw new Error(`Error ${response.status}: ${response.statusText}`);
  const data = await response.json();
  return data.totalElements ?? 0;
}
