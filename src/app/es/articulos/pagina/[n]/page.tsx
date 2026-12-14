/** Artículos, páginas 2 en adelante: /es/articulos/pagina/<n>/ */
import ArticulosIndex, { articulosExtraPages, articulosIndexMeta } from '@/components/ArticulosIndex';

type Props = { params: Promise<{ n: string }> };

export const generateStaticParams = async () => (await articulosExtraPages()).map((n) => ({ n }));
export const generateMetadata = async ({ params }: Props) => articulosIndexMeta(Number((await params).n));

export default async function ArticulosPagina({ params }: Props) {
  return <ArticulosIndex current={Number((await params).n)} />;
}
