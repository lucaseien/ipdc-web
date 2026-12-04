/**
 * Live Content API: `sanityFetch` etiqueta cada consulta y <SanityLive /> (en el layout)
 * revalida esas etiquetas cuando se publica algo en el Studio. No hace falta volver a desplegar.
 */
import { defineLive } from 'next-sanity/live';
import { client } from './client';

const { sanityFetch: liveFetch, SanityLive } = defineLive({
  client,
  // Sin vista previa de borradores por ahora: solo contenido publicado.
  serverToken: false,
  browserToken: false,
});

export { SanityLive };

/** Consulta contenido publicado, sin caracteres de edición visual. */
export async function sanityFetch<const Q extends string, T>(query: Q, params: Record<string, unknown> = {}): Promise<T> {
  const { data } = await liveFetch({ query, params, perspective: 'published', stega: false });
  return data as T;
}
