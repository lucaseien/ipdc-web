import { defineArrayMember, defineField, defineType } from 'sanity';

/** Texto enriquecido de entradas, artículos y eventos. */
export const blockContent = defineType({
  name: 'blockContent',
  title: 'Texto',
  type: 'array',
  of: [
    defineArrayMember({
      type: 'block',
      styles: [
        { title: 'Normal', value: 'normal' },
        { title: 'Título 2', value: 'h2' },
        { title: 'Título 3', value: 'h3' },
        { title: 'Título 4', value: 'h4' },
        { title: 'Cita', value: 'blockquote' },
      ],
      marks: {
        annotations: [
          defineArrayMember({
            name: 'link',
            title: 'Enlace',
            type: 'object',
            fields: [
              defineField({
                name: 'href',
                title: 'URL',
                type: 'url',
                validation: (r) => r.required().uri({ allowRelative: true, scheme: ['http', 'https', 'mailto', 'tel'] }),
              }),
            ],
          }),
        ],
      },
    }),
    defineArrayMember({
      name: 'imagen',
      title: 'Imagen',
      type: 'image',
      options: { hotspot: true },
      fields: [
        defineField({ name: 'alt', title: 'Texto alternativo', type: 'string', description: 'Describe la imagen para lectores de pantalla.' }),
        defineField({ name: 'caption', title: 'Epígrafe', type: 'string' }),
      ],
    }),
    defineArrayMember({
      name: 'youtube',
      title: 'Video de YouTube',
      type: 'object',
      fields: [
        defineField({ name: 'youtubeId', title: 'ID del video', type: 'string', description: 'Lo que sigue a "v=" en la URL.', validation: (r) => r.required() }),
        defineField({ name: 'title', title: 'Título', type: 'string', validation: (r) => r.required() }),
      ],
      preview: { select: { title: 'title', subtitle: 'youtubeId' } },
    }),
    defineArrayMember({
      name: 'callout',
      title: 'Recuadro destacado',
      type: 'object',
      fields: [
        defineField({ name: 'title', title: 'Título', type: 'string' }),
        defineField({
          name: 'tone',
          title: 'Estilo',
          type: 'string',
          options: { list: [{ title: 'Nota', value: 'note' }, { title: 'Destacado', value: 'accent' }], layout: 'radio' },
          initialValue: 'note',
        }),
        defineField({ name: 'body', title: 'Texto', type: 'array', of: [{ type: 'block', styles: [{ title: 'Normal', value: 'normal' }] }] }),
      ],
      preview: { select: { title: 'title' }, prepare: ({ title }) => ({ title: title || 'Recuadro destacado' }) },
    }),
  ],
});
