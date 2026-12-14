/** Plantilla de cada entrada: /es/blog/<slug>/ (las entradas se cargan en Sanity; el diseño está en src/components/ArticlePage.tsx) */
import { notFound } from 'next/navigation';
import ArticlePage from '@/components/ArticlePage';
import { categories, getPage, getPost, getPosts, postUrl } from '@/lib/content';
import { pageMeta } from '@/lib/seo';

type Props = { params: Promise<{ slug: string }> };

const findPost = async (params: Props['params']) => {
  const { slug } = await params;
  const [post, posts] = await Promise.all([getPost(slug), getPosts('es')]);
  if (!post) notFound();
  const i = posts.findIndex((p) => p.slug === slug);
  return { post, newer: i > 0 ? posts[i - 1] : undefined, older: i >= 0 ? posts[i + 1] : undefined };
};

// Las entradas nuevas que se publiquen en Sanity se generan en la primera visita.
export async function generateStaticParams() {
  return (await getPosts('es')).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { post } = await findPost(params);
  const d = post.data;
  return pageMeta({ title: d.title, description: d.description, path: postUrl(post), image: d.cover?.src, publishedTime: d.date });
}

export default async function Entrada({ params }: Props) {
  const { post, newer, older } = await findPost(params);

  return (
    <ArticlePage
      entry={post}
      path={postUrl(post)}
      section={{ label: 'Blog', href: '/es/blog/' }}
      category={{ label: categories[post.data.category], href: `/es/blog/categoria/${post.data.category}/` }}
      schemaType="BlogPosting"
      disclaimer={getPage('blog-descargo')}
      navLabel="Más entradas"
      newer={newer && { title: newer.data.title, href: postUrl(newer) }}
      older={older && { title: older.data.title, href: postUrl(older) }}
    />
  );
}
