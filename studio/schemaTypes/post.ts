import { defineField, defineType } from 'sanity';

export const post = defineType({
  name: 'post',
  title: 'Entrada del blog',
  type: 'document',
  fields: [
    defineField({ name: 'title', title: 'Título', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'slug', title: 'URL', type: 'slug', options: { source: 'title', maxLength: 96 }, validation: (r) => r.required() }),
    defineField({
      name: 'description',
      title: 'Resumen',
      type: 'text',
      rows: 3,
      description: 'Para buscadores y tarjetas (~150-160 caracteres).',
      validation: (r) => r.required().max(200),
    }),
    defineField({ name: 'date', title: 'Fecha', type: 'date', initialValue: () => new Date().toISOString().slice(0, 10), validation: (r) => r.required() }),
    defineField({
      name: 'category',
      title: 'Categoría',
      type: 'string',
      options: {
        list: [
          { title: 'Opinión', value: 'opinion' },
          { title: 'Noticias y eventos', value: 'noticias-y-eventos' },
        ],
        layout: 'radio',
      },
      validation: (r) => r.required(),
    }),
    defineField({ name: 'authors', title: 'Autores', type: 'array', of: [{ type: 'string' }] }),
    defineField({ name: 'authorPhoto', title: 'Foto del autor', type: 'image', options: { hotspot: true } }),
    defineField({
      name: 'cover',
      title: 'Imagen destacada',
      type: 'image',
      options: { hotspot: true },
      fields: [defineField({ name: 'alt', title: 'Texto alternativo', type: 'string' })],
    }),
    defineField({ name: 'body', title: 'Texto', type: 'blockContent' }),
    defineField({
      name: 'legacyUrl',
      title: 'URL en el sitio anterior',
      type: 'string',
      description: 'Opcional. Genera una redirección 301 hacia esta entrada (p. ej. "/2021/05/mi-articulo/").',
    }),
  ],
  orderings: [{ title: 'Fecha', name: 'dateDesc', by: [{ field: 'date', direction: 'desc' }] }],
  preview: { select: { title: 'title', subtitle: 'date', media: 'cover' } },
});
