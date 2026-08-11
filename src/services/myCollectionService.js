import { getToken } from './authService';

const API_BASE_URL = 'http://localhost:8080';

function authHeaders() {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function getMyCollections() {
  const response = await fetch(`${API_BASE_URL}/api/v1/my/collections`, {
    headers: authHeaders(),
  });
  if (!response.ok) throw new Error(`Error ${response.status}: ${response.statusText}`);
  return response.json(); // CollectionResponseDTO[]
}
