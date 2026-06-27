// Cliente HTTP base del frontend.
//
// Lee la URL del backend de la variable de entorno `VITE_API_URL`.
//   - Si está definida  -> `isApiConfigured === true`  -> se usan llamadas reales.
//   - Si está vacía      -> `isApiConfigured === false` -> services/api.ts usa mocks.
//
// El día que el backend .NET esté arriba, basta con definir VITE_API_URL en un
// archivo .env (ver .env.example). No hay que tocar las pantallas.

const API_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');

/** `true` cuando hay un backend configurado; si es `false`, se usan los mocks. */
export const isApiConfigured = API_URL.length > 0;

// ---- Token JWT ----
//
// El backend devuelve un JWT en login/registro. Lo guardamos en memoria y en
// localStorage para que la sesión sobreviva a recargas, y lo adjuntamos como
// `Authorization: Bearer <token>` en cada petición autenticada.

const TOKEN_KEY = 'edunova_token';

let authToken: string | null =
  typeof localStorage !== 'undefined' ? localStorage.getItem(TOKEN_KEY) : null;

/** Guarda (o limpia, con `null`) el token de sesión. */
export function setAuthToken(token: string | null): void {
  authToken = token;
  if (typeof localStorage === 'undefined') return;
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

/** Token de sesión actual (o `null` si no hay sesión). */
export function getAuthToken(): string | null {
  return authToken;
}

/** Error de red/HTTP con el código de estado, para que las pantallas reaccionen. */
export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: unknown;
  signal?: AbortSignal;
}

/** Extrae un mensaje legible del cuerpo de error del backend. */
function extractError(data: unknown, status: number): string {
  if (data && typeof data === 'object') {
    const obj = data as Record<string, unknown>;
    // AuthController -> { mensaje }, GlobalExceptionHandler -> { message }
    if (typeof obj.message === 'string') return obj.message;
    if (typeof obj.mensaje === 'string') return obj.mensaje;
    // Validación de [ApiController] -> ProblemDetails { title, errors: { campo: [msgs] } }
    if (obj.errors && typeof obj.errors === 'object') {
      const first = Object.values(obj.errors as Record<string, unknown>)[0];
      if (Array.isArray(first) && typeof first[0] === 'string') return first[0];
    }
    if (typeof obj.title === 'string') return obj.title;
  }
  return `Error ${status}`;
}

/** Hace una petición JSON al backend y devuelve el cuerpo ya parseado. */
export async function apiFetch<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { method = 'GET', body, signal } = options;

  // FormData (subida de archivos): el navegador define el Content-Type con el
  // boundary correcto, así que no lo fijamos ni serializamos a JSON.
  const isForm = typeof FormData !== 'undefined' && body instanceof FormData;

  const headers: Record<string, string> = {};
  if (body !== undefined && !isForm) headers['Content-Type'] = 'application/json';
  if (authToken) headers['Authorization'] = `Bearer ${authToken}`;

  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
    signal,
  });

  if (!response.ok) {
    let message = `Error ${response.status}`;
    try {
      message = extractError(await response.json(), response.status);
    } catch {
      // Respuesta sin cuerpo JSON: se conserva el mensaje por defecto.
    }
    throw new ApiError(response.status, message);
  }

  // 204 No Content u otras respuestas sin cuerpo.
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}
