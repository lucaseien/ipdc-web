/** Listado paginado de artículos. Lo usan las 2 páginas de listado de /es/articulos/. */
import { notFound } from 'next/navigation';
import PageHeader from './PageHeader';
import PostCard from './PostCard';
import Pagination from './Pagination';
import Callout from './Callout';
import { articuloUrl, getArticulos, getPage, pageCount, pageSlice } from '@/lib/content';
import { Markdown } from '@/lib/mdx';
import { pageMeta } from '@/lib/seo';

const BASE = '/es/articulos/';

/** Título y descripción de una página del listado. */
export function articulosIndexMeta(current: number) {
  const { title, description } = getPage('articulos').data;
  return pageMeta({
    title: current > 1 ? `${title} — Página ${current}` : title,
    description,
    path: current > 1 ? `${BASE}pagina/${current}/` : BASE,
  });
}

/** Números de página a partir de la 2 (la 1 es la URL base). */
export async function articulosExtraPages() {
  const total = pageCount(await getArticulos('es'));
  return Array.from({ length: total - 1 }, (_, i) => String(i + 2));
}

export default async function ArticulosIndex({ current }: { current: number }) {
  const all = await getArticulos('es');
  const total = pageCount(all);
  // Las páginas 2+ se generan bajo demanda: una página fuera de rango da 404.
  if (!Number.isInteger(current) || current < 1 || current > total) notFound();
  const articulos = pageSlice(all, current);
  const intro = getPage('articulos');

  return (
    <>
      <PageHeader title={intro.data.title} breadcrumbs={[{ label: 'Inicio', href: '/es/' }, { label: intro.data.title }]}>
        {current === 1 && (
          <div className="mt-6 max-w-2xl text-lead text-tinta-2 [&_p]:text-pretty">
            <Markdown entry={intro} />
          </div>
        )}
      </PageHeader>

      <div className="container-page py-12 sm:py-16">
        {articulos.length === 0 ? (
          <p className="max-w-(--container-prose) rounded-card border border-dashed border-linea p-6 text-tinta-2">
            Todavía no hay artículos publicados. Volvé pronto.
          </p>
        ) : (
          <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {articulos.map((a) => (
              <li key={a.id}>
                <PostCard
                  title={a.data.title}
                  href={articuloUrl(a)}
                  date={a.data.date}
                  authors={a.data.authors}
                  excerpt={a.data.description}
                  headingLevel="h2"
                />
              </li>
            ))}
          </ul>
        )}

        <Pagination current={current} total={total} base={BASE} />

        <div className="mt-16 max-w-(--container-prose)">
          <Callout>
            <Markdown entry={getPage('articulos-descargo')} />
          </Callout>
        </div>
      </div>
    </>
  );
}
