/** Plantilla de lectura compartida por las entradas del blog y los artículos. */
import Image from 'next/image';
import Breadcrumbs from './Breadcrumbs';
import Callout from './Callout';
import Icon from './Icon';
import JsonLd from './JsonLd';
import RichText, { readingMinutes } from './RichText';
import { formatDate } from '@/lib/format';
import type { Articulo, Pagina } from '@/lib/content';
import { Markdown } from '@/lib/mdx';
import { site } from '@/config/site';

interface LinkItem {
  title: string;
  href: string;
}

interface Props {
  entry: Articulo;
  /** Ruta de esta página, p. ej. "/es/blog/mi-entrada/". */
  path: string;
  /** Sección a la que pertenece (migas de pan). */
  section: { label: string; href: string };
  category?: { label: string; href: string };
  /** Tipo de schema.org para buscadores. */
  schemaType: 'BlogPosting' | 'Article';
  /** Descargo que se muestra al pie del texto. */
  disclaimer: Pagina;
  navLabel: string;
  newer?: LinkItem;
  older?: LinkItem;
}

export default function ArticlePage({ entry, path, section, category, schemaType, disclaimer, navLabel, newer, older }: Props) {
  const d = entry.data;
  const minutes = readingMinutes(entry.body);
  const isoDate = d.date.toISOString().slice(0, 10);

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': schemaType,
          headline: d.title,
          description: d.description,
          datePublished: isoDate,
          inLanguage: 'es',
          author: d.authors.length ? d.authors.map((name) => ({ '@type': 'Person', name })) : { '@id': `${site.url}/#organization` },
          publisher: { '@id': `${site.url}/#organization` },
          mainEntityOfPage: new URL(path, site.url).href,
        }}
      />

      <article>
        <header className="relative isolate overflow-hidden border-b border-linea">
          <div className="reticula absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" aria-hidden="true" />
          <div className="container-page pt-8 pb-10 sm:pt-12 sm:pb-14">
            <Breadcrumbs items={[{ label: 'Inicio', href: '/es/' }, section, { label: d.title }]} />
            <div className="mx-auto mt-10 max-w-(--container-prose)">
              {category && (
                <p className="label">
                  <a href={category.href} className="text-celeste-700 no-underline hover:underline">
                    {category.label}
                  </a>
                </p>
              )}
              <h1 className="mt-3 text-h1 font-medium">{d.title}</h1>
              <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3 text-small text-tinta-2">
                {d.authorPhoto && (
                  <Image
                    src={d.authorPhoto.src}
                    alt=""
                    width={56}
                    height={56}
                    className="size-14 rounded-full bg-white object-cover object-top ring-2 ring-white"
                  />
                )}
                <div>
                  {d.authors.length > 0 && (
                    <p>
                      Por <span className="font-semibold text-tinta">{d.authors.join(' y ')}</span>
                    </p>
                  )}
                  <p>
                    <time dateTime={isoDate}>{formatDate(d.date)}</time>
                    <span aria-hidden="true"> · </span>
                    {minutes} min de lectura
                  </p>
                </div>
              </div>
            </div>
          </div>
        </header>

        <div className="container-page py-12 sm:py-16">
          <div className="prose-site mx-auto [&_.footnotes]:mt-14 [&_.footnotes]:border-t [&_.footnotes]:border-linea [&_.footnotes]:pt-6 [&_.footnotes]:text-small">
            <RichText value={entry.body} />
          </div>
          <div className="mx-auto mt-14 max-w-(--container-prose)">
            <Callout>
              <Markdown entry={disclaimer} />
            </Callout>
          </div>
        </div>
      </article>

      <nav aria-label={navLabel} className="container-page pb-20 sm:pb-24">
        <div className="mx-auto grid max-w-(--container-prose) gap-4 border-t border-linea pt-8 sm:grid-cols-2">
          {older ? (
            <a href={older.href} className="group rounded-card p-3 no-underline hover:bg-white">
              <span className="flex items-center gap-2 text-small text-tinta-3">
                <Icon name="arrow-left" className="size-4" /> Anterior
              </span>
              <span className="mt-1 block font-display text-[1.125rem] leading-snug font-semibold text-azul-900 group-hover:underline">
                {older.title}
              </span>
            </a>
          ) : (
            <span />
          )}
          {newer && (
            <a href={newer.href} className="group rounded-card p-3 text-right no-underline hover:bg-white">
              <span className="flex items-center justify-end gap-2 text-small text-tinta-3">
                Siguiente <Icon name="arrow-right" className="size-4" />
              </span>
              <span className="mt-1 block font-display text-[1.125rem] leading-snug font-semibold text-azul-900 group-hover:underline">
                {newer.title}
              </span>
            </a>
          )}
        </div>
      </nav>
    </>
  );
}
