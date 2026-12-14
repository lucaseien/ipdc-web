/**
 * Contenido del sitio.
 * - Textos institucionales: archivos .mdx de src/content/paginas/ (se editan en el repo).
 * - Blog, artículos, eventos, personas y Consejos Directivos: Sanity (se editan en el Studio, ver studio/).
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse as parseYaml } from 'yaml';
import { z } from 'zod';
import type { PortableTextBlock } from 'next-sanity';
import type { Lang } from '@/i18n/ui';
import { sanityFetch } from '@/sanity/live';
import { ARTICULO_QUERY, ARTICULOS_QUERY, CONSEJOS_QUERY, EVENT_QUERY, EVENTS_QUERY, POST_QUERY, POSTS_QUERY } from '@/sanity/queries';

const CONTENT = join(process.cwd(), 'src/content');

/** Imagen con sus medidas (lo que necesita <Image> de Next). */
export interface ImageData {
  src: string;
  width: number;
  height: number;
}

// ───────────────────────── Textos institucionales (MDX) ─────────────────────────

/** src/content/paginas/<idioma>/<id>.mdx */
const pageSchema = z.object({
  title: z.string(),
  description: z.string().max(200),
  /** Bajada que se muestra debajo del título (opcional) */
  lead: z.string().optional(),
});

export interface Pagina {
  /** "<idioma>/<id>" */
  id: string;
  data: z.output<typeof pageSchema>;
  /** Texto Markdown/MDX, sin el frontmatter */
  body: string;
  format: 'md' | 'mdx';
}

export function getPage(id: string, lang: Lang = 'es'): Pagina {
  const rel = `src/content/paginas/${lang}/${id}`;
  const file = ['.mdx', '.md'].map((ext) => join(CONTENT, 'paginas', lang, id + ext)).find(existsSync);
  if (!file) throw new Error(`Falta el texto ${rel}.mdx`);
  const raw = readFileSync(file, 'utf8');
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  const result = pageSchema.safeParse(m ? parseYaml(m[1]) : {});
  if (!result.success) throw new Error(`Contenido inválido en ${rel}:\n${z.prettifyError(result.error)}`);
  return { id: `${lang}/${id}`, data: result.data, body: m ? m[2] : raw, format: file.endsWith('.mdx') ? 'mdx' : 'md' };
}

// ───────────────────────── Sanity: tipos ─────────────────────────

type SanityImage = ImageData & { alt?: string | null };

export const categories = {
  opinion: 'Opinión',
  'noticias-y-eventos': 'Noticias y eventos',
} as const;
export type Category = keyof typeof categories;
export const isCategory = (c: string): c is Category => c in categories;

/** Entrada o evento de Sanity con la misma forma que usan las páginas. */
interface Entry<T, B = undefined> {
  id: string;
  lang: Lang;
  slug: string;
  data: T;
  body: B;
}

/** Datos comunes a las entradas del blog y los artículos. */
interface ArticuloData {
  title: string;
  description: string;
  date: Date;
  authors: string[];
  authorPhoto?: ImageData;
  cover?: ImageData;
  coverAlt?: string;
}
export type Articulo = Entry<ArticuloData, PortableTextBlock[] | undefined>;

interface PostData extends ArticuloData {
  category: Category;
}
export type Post = Entry<PostData, PortableTextBlock[] | undefined>;

interface EventData {
  title: string;
  description: string;
  startDate: Date;
  endDate?: Date;
  location?: string;
  address?: string;
  modality?: string;
  cover?: ImageData;
  coverAlt?: string;
  registrationUrl?: string;
  videos: { youtubeId: string; title: string; poster?: ImageData }[];
  partners: { group: string; name: string; logo: ImageData; url?: string }[];
}
export type Evento = Entry<EventData, PortableTextBlock[] | undefined>;

export interface Persona {
  id: string;
  name: string;
  listName: string;
  photo?: ImageData;
  memoriam: boolean;
}

// Formas crudas que devuelve GROQ (null en lugar de undefined).
interface RawArticulo {
  _id: string;
  slug: string;
  title: string;
  description: string;
  date: string;
  authors: string[];
  authorPhoto: SanityImage | null;
  cover: SanityImage | null;
  body?: PortableTextBlock[] | null;
}
interface RawPost extends RawArticulo {
  category: Category;
}
interface RawEvent {
  _id: string;
  slug: string;
  title: string;
  description: string;
  startDate: string;
  endDate: string | null;
  location: string | null;
  address: string | null;
  modality: string | null;
  registrationUrl: string | null;
  cover: SanityImage | null;
  body?: PortableTextBlock[] | null;
  videos?: { youtubeId: string; title: string; poster: SanityImage | null }[];
  partners?: { group: string; name: string; url: string | null; logo: SanityImage | null }[];
}
interface RawConsejo {
  _id: string;
  period: string;
  current: boolean;
  members: { _key: string; role: string; persona: { _id: string; name: string; listName: string; memoriam: boolean; photo: SanityImage | null } | null }[];
}

// ───────────────────────── Sanity: conversión ─────────────────────────

const img = (i: SanityImage | null | undefined): ImageData | undefined =>
  i?.src ? { src: i.src, width: i.width, height: i.height } : undefined;
const opt = <T,>(v: T | null | undefined) => v ?? undefined;
/** Fechas "AAAA-MM-DD" de Sanity → Date en UTC (igual que antes con el frontmatter). */
const date = (s: string) => new Date(`${s}T00:00:00Z`);

const toArticulo = (p: RawArticulo): Articulo => ({
  id: p._id,
  lang: 'es',
  slug: p.slug,
  data: {
    title: p.title,
    description: p.description,
    date: date(p.date),
    authors: p.authors,
    authorPhoto: img(p.authorPhoto),
    cover: img(p.cover),
    coverAlt: opt(p.cover?.alt),
  },
  body: opt(p.body),
});

const toPost = (p: RawPost): Post => {
  const a = toArticulo(p);
  return { ...a, data: { ...a.data, category: p.category } };
};

const toEvent = (e: RawEvent): Evento => ({
  id: e._id,
  lang: 'es',
  slug: e.slug,
  data: {
    title: e.title,
    description: e.description,
    startDate: date(e.startDate),
    endDate: e.endDate ? date(e.endDate) : undefined,
    location: opt(e.location),
    address: opt(e.address),
    modality: opt(e.modality),
    registrationUrl: opt(e.registrationUrl),
    cover: img(e.cover),
    coverAlt: opt(e.cover?.alt),
    videos: (e.videos ?? []).map((v) => ({ youtubeId: v.youtubeId, title: v.title, poster: img(v.poster) })),
    partners: (e.partners ?? []).flatMap((p) => {
      const logo = img(p.logo);
      return logo ? [{ group: p.group, name: p.name, logo, url: opt(p.url) }] : [];
    }),
  },
  body: opt(e.body),
});

// ───────────────────────── Consultas ─────────────────────────

export const POSTS_PER_PAGE = 10;

/** Entradas publicadas, de la más reciente a la más antigua (sin el texto). */
export async function getPosts(lang: Lang = 'es', category?: Category): Promise<Post[]> {
  void lang; // por ahora solo hay contenido en español
  const raw = await sanityFetch<typeof POSTS_QUERY, RawPost[]>(POSTS_QUERY);
  return raw.filter((p) => p.title && p.date && isCategory(p.category) && (!category || p.category === category)).map(toPost);
}

/** Una entrada con su texto. */
export async function getPost(slug: string): Promise<Post | undefined> {
  const raw = await sanityFetch<typeof POST_QUERY, RawPost | null>(POST_QUERY, { slug });
  return raw && raw.date ? toPost(raw) : undefined;
}

/** Artículos publicados, del más reciente al más antiguo (sin el texto). */
export async function getArticulos(lang: Lang = 'es'): Promise<Articulo[]> {
  void lang;
  const raw = await sanityFetch<typeof ARTICULOS_QUERY, RawArticulo[]>(ARTICULOS_QUERY);
  return raw.filter((a) => a.title && a.date).map(toArticulo);
}

/** Un artículo con su texto. */
export async function getArticulo(slug: string): Promise<Articulo | undefined> {
  const raw = await sanityFetch<typeof ARTICULO_QUERY, RawArticulo | null>(ARTICULO_QUERY, { slug });
  return raw && raw.date ? toArticulo(raw) : undefined;
}

export async function getEvents(lang: Lang = 'es') {
  void lang;
  const raw = await sanityFetch<typeof EVENTS_QUERY, RawEvent[]>(EVENTS_QUERY);
  const events = raw.filter((e) => e.title && e.startDate).map(toEvent);
  const now = Date.now();
  const end = (e: Evento) => (e.data.endDate ?? e.data.startDate).valueOf();
  return {
    upcoming: events.filter((e) => end(e) >= now).sort((a, b) => a.data.startDate.valueOf() - b.data.startDate.valueOf()),
    past: events.filter((e) => end(e) < now).sort((a, b) => b.data.startDate.valueOf() - a.data.startDate.valueOf()),
  };
}

/** Un evento con su texto, videos y aliados. */
export async function getEvent(slug: string): Promise<Evento | undefined> {
  const raw = await sanityFetch<typeof EVENT_QUERY, RawEvent | null>(EVENT_QUERY, { slug });
  return raw && raw.startDate ? toEvent(raw) : undefined;
}

export const postUrl = (p: Pick<Post, 'lang' | 'slug'>) => `/${p.lang}/blog/${p.slug}/`;
export const articuloUrl = (a: Pick<Articulo, 'lang' | 'slug'>) => `/${a.lang}/articulos/${a.slug}/`;
export const eventUrl = (e: Pick<Evento, 'lang' | 'slug'>) => `/${e.lang}/eventos/${e.slug}/`;

/** Cantidad de páginas de un listado paginado (mínimo 1). */
export const pageCount = (items: unknown[]) => Math.max(1, Math.ceil(items.length / POSTS_PER_PAGE));
export const pageSlice = <T,>(items: T[], n: number) => items.slice((n - 1) * POSTS_PER_PAGE, n * POSTS_PER_PAGE);

/** Consejos Directivos con cada persona resuelta, del más reciente al más antiguo. */
export async function getComisiones() {
  const raw = await sanityFetch<typeof CONSEJOS_QUERY, RawConsejo[]>(CONSEJOS_QUERY);
  return raw.map((c) => ({
    id: c._id,
    period: c.period,
    current: c.current,
    members: c.members.flatMap((m) =>
      m.persona
        ? [
            {
              key: m._key,
              role: m.role,
              persona: {
                id: m.persona._id,
                name: m.persona.name,
                listName: m.persona.listName,
                memoriam: m.persona.memoriam,
                photo: img(m.persona.photo),
              } satisfies Persona,
            },
          ]
        : [],
    ),
  }));
}

const collator = new Intl.Collator('es', { sensitivity: 'base' });
export const byListName = (a: { listName: string }, b: { listName: string }) => collator.compare(a.listName, b.listName);
