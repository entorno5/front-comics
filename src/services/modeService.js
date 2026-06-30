const API_BASE_URL = 'http://localhost:8080';

export async function getMode() {
  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/mode`);
    if (!response.ok) return 'default';
    const data = await response.json();
    return data.profile ?? 'default';
  } catch {
    return 'default';
  }
}
