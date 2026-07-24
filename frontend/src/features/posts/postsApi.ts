import type { NewPost, Post } from './types';

/**
 * Cliente HTTP de la API de posts.
 * Se aisla aqui para que los thunks no conozcan detalles de transporte.
 */

const BASE_URL = import.meta.env.VITE_API_URL ?? '/api/v1';

/** Extrae el mensaje de error del backend, con un fallback legible. */
async function toError(response: Response): Promise<Error> {
  try {
    const body = await response.json();
    const detail = body?.detail;
    if (typeof detail === 'string') return new Error(detail);
  } catch {
    /* respuesta sin cuerpo JSON: se usa el fallback */
  }
  return new Error(`Error ${response.status} al comunicarse con el servidor`);
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...init,
  });

  if (!response.ok) throw await toError(response);

  return (await response.json()) as T;
}

export const postsApi = {
  /** GET /posts — listado completo. */
  list: () => request<Post[]>('/posts'),

  /** POST /posts — retorna el post creado. */
  create: (payload: NewPost) =>
    request<Post>('/posts', { method: 'POST', body: JSON.stringify(payload) }),

  /** DELETE /posts/:id — retorna el post eliminado. */
  remove: (id: number) => request<Post>(`/posts/${id}`, { method: 'DELETE' }),
};
