const API_BASE_URL = 'http://localhost:8080';

export async function getComics() {
  const response = await fetch(`${API_BASE_URL}/api/v1/comics`);
  if (!response.ok) {
    throw new Error(`Error ${response.status}: ${response.statusText}`);
  }
  const data = await response.json();
  const comics = Array.isArray(data) ? data : (data.content ?? []);
  const isMock = data.mock === true;
  return { comics, isMock };
}
