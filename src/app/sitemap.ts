/** /sitemap.xml: todas las páginas públicas (sin la guía de estilo). */
import type { MetadataRoute } from 'next';
import { articuloUrl, categories, eventUrl, getArticulos, getEvents, getPosts, postUrl } from '@/lib/content';
import { articulosExtraPages } from '@/components/ArticulosIndex';
import { extraPages } from '@/components/BlogIndex';
import { site } from '@/config/site';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ upcoming, past }, posts, pages, articulos, articulosPages] = await Promise.all([
    getEvents('es'),
    getPosts('es'),
    extraPages(),
    getArticulos('es'),
    articulosExtraPages(),
  ]);
  const cats = Object.keys(categories) as (keyof typeof categories)[];
  const catPages = await Promise.all(cats.map(async (c) => [c, await extraPages(c)] as const));
  const paths = [
    '/es/',
    '/es/instituto/',
    '/es/instituto/que-hacemos/',
    '/es/instituto/autoridades/',
    '/es/instituto/miembros/',
    '/es/eventos/',
    '/es/contacto/',
    '/es/blog/',
    ...pages.map((n) => `/es/blog/pagina/${n}/`),
    ...catPages.flatMap(([c, ns]) => [`/es/blog/categoria/${c}/`, ...ns.map((n) => `/es/blog/categoria/${c}/pagina/${n}/`)]),
    ...posts.map(postUrl),
    '/es/articulos/',
    ...articulosPages.map((n) => `/es/articulos/pagina/${n}/`),
    ...articulos.map(articuloUrl),
    ...[...upcoming, ...past].map(eventUrl),
  ];
  return paths.map((p) => ({ url: new URL(p, site.url).href }));
}
