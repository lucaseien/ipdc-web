/** Plantilla de cada artículo: /es/articulos/<slug>/ (los artículos se cargan en Sanity; el diseño está en src/components/ArticlePage.tsx) */
import { notFound } from 'next/navigation';
import ArticlePage from '@/components/ArticlePage';
import { articuloUrl, getArticulo, getArticulos, getPage } from '@/lib/content';
import { pageMeta } from '@/lib/seo';

type Props = { params: Promise<{ slug: string }> };

const findArticulo = async (params: Props['params']) => {
  const { slug } = await params;
  const [articulo, articulos] = await Promise.all([getArticulo(slug), getArticulos('es')]);
  if (!articulo) notFound();
  const i = articulos.findIndex((a) => a.slug === slug);
  return { articulo, newer: i > 0 ? articulos[i - 1] : undefined, older: i >= 0 ? articulos[i + 1] : undefined };
};

// Los artículos nuevos que se publiquen en Sanity se generan en la primera visita.
export async function generateStaticParams() {
  return (await getArticulos('es')).map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { articulo } = await findArticulo(params);
  const d = articulo.data;
  return pageMeta({ title: d.title, description: d.description, path: articuloUrl(articulo), image: d.cover?.src, publishedTime: d.date });
}

export default async function ArticuloPagina({ params }: Props) {
  const { articulo, newer, older } = await findArticulo(params);

  return (
    <ArticlePage
      entry={articulo}
      path={articuloUrl(articulo)}
      section={{ label: 'Artículos', href: '/es/articulos/' }}
      schemaType="Article"
      disclaimer={getPage('articulos-descargo')}
      navLabel="Más artículos"
      newer={newer && { title: newer.data.title, href: articuloUrl(newer) }}
      older={older && { title: older.data.title, href: articuloUrl(older) }}
    />
  );
}
