import { defineField, defineType } from 'sanity';

export const persona = defineType({
  name: 'persona',
  title: 'Persona',
  type: 'document',
  fields: [
    defineField({ name: 'name', title: 'Nombre', type: 'string', description: 'Como se muestra en las tarjetas, p. ej. "Dr. Mario Módica Lucente".', validation: (r) => r.required() }),
    defineField({
      name: 'listName',
      title: 'Nombre para listados',
      type: 'string',
      description: '"Apellido, Nombre". Define el orden alfabético.',
      validation: (r) => r.required(),
    }),
    defineField({ name: 'photo', title: 'Foto', type: 'image', options: { hotspot: true }, description: 'Opcional. Sin foto se muestran las iniciales.' }),
    defineField({ name: 'member', title: 'Es miembro', type: 'boolean', initialValue: true }),
    defineField({ name: 'memoriam', title: 'In memoriam', type: 'boolean', initialValue: false }),
  ],
  orderings: [{ title: 'Apellido', name: 'listName', by: [{ field: 'listName', direction: 'asc' }] }],
  preview: { select: { title: 'name', subtitle: 'listName', media: 'photo' } },
});
