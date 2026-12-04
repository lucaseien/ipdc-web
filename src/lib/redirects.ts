/**
 * Redirecciones 301 (las usa next.config.ts):
 * - la raíz "/" → "/es/";
 * - reglas fijas del sitio anterior → rutas nuevas;
 * - una regla por cada entrada del blog que tenga "URL en el sitio anterior" en Sanity.
 * Así no hay que mantener la lista de redirecciones del blog a mano.
 * Las reglas del blog se leen al compilar: una entrada nueva con URL anterior necesita un nuevo deploy.
 */
import { createClient } from '@sanity/client';
import { apiVersion, dataset, projectId } from '../sanity/env';

// Cliente simple (sin next-sanity) porque esto corre al cargar next.config.ts.
const client = createClient({ projectId, dataset, apiVersion, useCdn: false, perspective: 'published' });
const LEGACY_REDIRECTS_QUERY = `*[_type == "post" && defined(slug.current) && defined(legacyUrl)]{ legacyUrl, "slug": slug.current }`;

const STATIC_RULES: [from: string, to: string][] = [
  ['/', '/es/'],
  // Páginas del sitio anterior del IDSP (idsp.com.py)
  ['/consejo-directivo/', '/es/instituto/autoridades/'],
];

async function blogRules(): Promise<[string, string][]> {
  const posts = await client.fetch<{ legacyUrl: string; slug: string }[]>(LEGACY_REDIRECTS_QUERY);
  // Se acepta la URL completa o solo la ruta: "https://idsp.com.py/mi-entrada/" → "/mi-entrada/"
  return posts.map((p) => [new URL(p.legacyUrl, 'https://x.invalid').pathname, `/es/blog/${p.slug}/`]);
}

export async function legacyRedirects() {
  return [...(await blogRules()), ...STATIC_RULES].map(([source, destination]) => ({
    // Next compara sin la barra final; se quita para que "/viejo" y "/viejo/" redirijan igual.
    source: source === '/' ? '/' : source.replace(/\/$/, ''),
    destination,
    statusCode: 301 as const,
  }));
}
