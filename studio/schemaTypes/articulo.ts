import { defineField, defineType } from 'sanity';

export const articulo = defineType({
  name: 'articulo',
  title: 'Artículo',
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
  ],
  orderings: [{ title: 'Fecha', name: 'dateDesc', by: [{ field: 'date', direction: 'desc' }] }],
  preview: { select: { title: 'title', subtitle: 'date', media: 'cover' } },
});
