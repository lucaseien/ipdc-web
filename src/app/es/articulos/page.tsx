/** Artículos, página 1: /es/articulos/ (el diseño del listado está en src/components/ArticulosIndex.tsx) */
import ArticulosIndex, { articulosIndexMeta } from '@/components/ArticulosIndex';

export const generateMetadata = () => articulosIndexMeta(1);

export default function Articulos() {
  return <ArticulosIndex current={1} />;
}
