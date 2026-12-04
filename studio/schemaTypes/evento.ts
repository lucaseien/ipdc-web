import { defineArrayMember, defineField, defineType } from 'sanity';

export const evento = defineType({
  name: 'evento',
  title: 'Evento',
  type: 'document',
  groups: [
    { name: 'info', title: 'Información', default: true },
    { name: 'media', title: 'Videos y aliados' },
  ],
  fields: [
    defineField({ name: 'title', title: 'Título', type: 'string', group: 'info', validation: (r) => r.required() }),
    defineField({ name: 'slug', title: 'URL', type: 'slug', group: 'info', options: { source: 'title', maxLength: 96 }, validation: (r) => r.required() }),
    defineField({ name: 'description', title: 'Resumen', type: 'text', rows: 3, group: 'info', validation: (r) => r.required().max(200) }),
    defineField({ name: 'startDate', title: 'Fecha de inicio', type: 'date', group: 'info', validation: (r) => r.required() }),
    defineField({
      name: 'endDate',
      title: 'Fecha de cierre',
      type: 'date',
      group: 'info',
      description: 'Solo si dura más de un día.',
      validation: (r) =>
        r.custom((end, ctx) => {
          const start = (ctx.document as { startDate?: string } | undefined)?.startDate;
          return !end || !start || end >= start || 'Debe ser igual o posterior a la fecha de inicio';
        }),
    }),
    defineField({ name: 'location', title: 'Lugar', type: 'string', group: 'info' }),
    defineField({ name: 'address', title: 'Dirección', type: 'string', group: 'info' }),
    defineField({ name: 'modality', title: 'Modalidad', type: 'string', group: 'info', description: 'P. ej. "Presencial y virtual".' }),
    defineField({ name: 'registrationUrl', title: 'Enlace de inscripción', type: 'url', group: 'info' }),
    defineField({
      name: 'cover',
      title: 'Imagen',
      type: 'image',
      group: 'info',
      options: { hotspot: true },
      fields: [defineField({ name: 'alt', title: 'Texto alternativo', type: 'string' })],
    }),
    defineField({ name: 'body', title: 'Texto', type: 'blockContent', group: 'info' }),
    defineField({
      name: 'videos',
      title: 'Videos',
      type: 'array',
      group: 'media',
      of: [
        defineArrayMember({
          name: 'video',
          type: 'object',
          fields: [
            defineField({ name: 'youtubeId', title: 'ID de YouTube', type: 'string', validation: (r) => r.required() }),
            defineField({ name: 'title', title: 'Título', type: 'string', validation: (r) => r.required() }),
            defineField({ name: 'poster', title: 'Imagen de portada', type: 'image', description: 'Opcional; si falta se usa la de YouTube.' }),
          ],
          preview: { select: { title: 'title', subtitle: 'youtubeId', media: 'poster' } },
        }),
      ],
    }),
    defineField({
      name: 'partners',
      title: 'Aliados',
      type: 'array',
      group: 'media',
      of: [
        defineArrayMember({
          name: 'aliado',
          type: 'object',
          fields: [
            defineField({ name: 'group', title: 'Grupo', type: 'string', description: 'P. ej. "Organizan" o "Apoyan".', validation: (r) => r.required() }),
            defineField({ name: 'name', title: 'Nombre', type: 'string', validation: (r) => r.required() }),
            defineField({ name: 'logo', title: 'Logo', type: 'image', validation: (r) => r.required() }),
            defineField({ name: 'url', title: 'Sitio web', type: 'url' }),
          ],
          preview: { select: { title: 'name', subtitle: 'group', media: 'logo' } },
        }),
      ],
    }),
  ],
  orderings: [{ title: 'Fecha', name: 'startDesc', by: [{ field: 'startDate', direction: 'desc' }] }],
  preview: { select: { title: 'title', subtitle: 'startDate', media: 'cover' } },
});
