import type { NextConfig } from 'next';
import { legacyRedirects } from './src/lib/redirects';

/**
 * Dominio con el que se arman las URLs absolutas (imagen para redes, URL canónica, sitemap).
 * En Netlify se toma del deploy: URL es el dominio principal del sitio (hoy ipdc-staging.netlify.app;
 * cuando se conecte idsp.com.py pasa a ser ese) y DEPLOY_PRIME_URL el de las vistas previas.
 * SITE_URL, si se define, tiene prioridad. En local se usa el dominio definitivo.
 */
const siteUrl = (
  process.env.SITE_URL ||
  (process.env.CONTEXT === 'production' ? process.env.URL : process.env.DEPLOY_PRIME_URL) ||
  'https://idsp.com.py'
).replace(/\/$/, '');

const nextConfig: NextConfig = {
  // Disponible en el código como process.env.SITE_URL (ver src/config/site.ts).
  env: { SITE_URL: siteUrl },
  // Todas las URLs terminan en "/" (igual que el sitio anterior y los enlaces ya publicados).
  trailingSlash: true,
  // Sin el indicador flotante de Next.js en modo desarrollo.
  devIndicators: false,
  // Formatos modernos para las imágenes optimizadas.
  // Las imágenes cargadas en Sanity se sirven desde cdn.sanity.io.
  images: { formats: ['image/avif', 'image/webp'], remotePatterns: [{ protocol: 'https', hostname: 'cdn.sanity.io' }] },
  // Redirecciones 301 del sitio anterior y de la raíz → /es/ (ver src/lib/redirects.ts).
  redirects: async () => legacyRedirects(),
};

export default nextConfig;
