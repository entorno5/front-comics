/**
 * Convierte una respuesta de error de la API en un Error legible,
 * usando el `message` del cuerpo estándar { code, message, status } si existe.
 */
export async function throwApiError(response) {
  let message = `Error ${response.status}: ${response.statusText}`;
  if (response.status === 403) {
    message = 'No tienes permisos para realizar esta acción.';
  } else {
    try {
      const body = await response.json();
      if (body?.message) message = body.message;
    } catch {
      // sin cuerpo JSON: se mantiene el mensaje genérico
    }
  }
  throw new Error(message);
}
