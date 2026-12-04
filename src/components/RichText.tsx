/**
 * Texto enriquecido de Sanity (Portable Text) con los mismos componentes que los .mdx.
 * Uso: <RichText value={post.body} />
 */
import Image from 'next/image';
import { PortableText, toPlainText, type PortableTextBlock, type PortableTextComponents } from 'next-sanity';
import Callout from './Callout';
import YouTube from './YouTube';
import type { ImageData } from '@/lib/content';

/** Ancla para los títulos (equivalente a rehype-slug en los .mdx). */
const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const heading =
  (H: 'h2' | 'h3' | 'h4') =>
  ({ value, children }: { value: PortableTextBlock; children?: React.ReactNode }) => <H id={slugify(toPlainText(value))}>{children}</H>;

const components: PortableTextComponents = {
  block: { h2: heading('h2'), h3: heading('h3'), h4: heading('h4') },
  marks: {
    link: ({ value, children }) => {
      const href: string = value?.href ?? '#';
      const external = /^https?:\/\//.test(href);
      return (
        <a href={href} rel={external ? 'noopener' : undefined}>
          {children}
        </a>
      );
    },
  },
  types: {
    imagen: ({ value }: { value: { image?: ImageData; alt?: string; caption?: string } }) =>
      value.image ? (
        <figure>
          <Image
            src={value.image.src}
            width={value.image.width}
            height={value.image.height}
            alt={value.alt ?? ''}
            sizes="(min-width: 768px) 720px, 100vw"
            className="h-auto w-full rounded-card"
          />
          {value.caption && <figcaption>{value.caption}</figcaption>}
        </figure>
      ) : null,
    youtube: ({ value }: { value: { youtubeId: string; title: string } }) => (
      <div className="not-prose my-8">
        <YouTube id={value.youtubeId} title={value.title} />
      </div>
    ),
    callout: ({ value }: { value: { title?: string; tone?: 'note' | 'accent'; body?: PortableTextBlock[] } }) => (
      <Callout title={value.title} tone={value.tone} className="not-prose my-8">
        {value.body && <PortableText value={value.body} />}
      </Callout>
    ),
  },
};

export default function RichText({ value }: { value?: PortableTextBlock[] }) {
  return value?.length ? <PortableText value={value} components={components} /> : null;
}

/** Minutos de lectura estimados (220 palabras por minuto). */
export const readingMinutes = (value?: PortableTextBlock[]) =>
  Math.max(1, Math.round((value?.length ? toPlainText(value) : '').split(/\s+/).filter(Boolean).length / 220));
