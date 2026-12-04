import { defineArrayMember, defineField, defineType } from 'sanity';

export const consejoDirectivo = defineType({
  name: 'consejoDirectivo',
  title: 'Consejo Directivo',
  type: 'document',
  fields: [
    defineField({ name: 'period', title: 'Período', type: 'string', description: 'P. ej. "2023-2025".', validation: (r) => r.required() }),
    defineField({ name: 'current', title: 'Consejo vigente', type: 'boolean', initialValue: false, description: 'Marcar solo en el consejo actual.' }),
    defineField({
      name: 'members',
      title: 'Integrantes',
      type: 'array',
      of: [
        defineArrayMember({
          name: 'cargo',
          type: 'object',
          fields: [
            defineField({ name: 'persona', title: 'Persona', type: 'reference', to: [{ type: 'persona' }], validation: (r) => r.required() }),
            defineField({ name: 'role', title: 'Cargo', type: 'string', validation: (r) => r.required() }),
          ],
          preview: { select: { title: 'persona.name', subtitle: 'role', media: 'persona.photo' } },
        }),
      ],
    }),
  ],
  orderings: [{ title: 'Período', name: 'periodDesc', by: [{ field: 'period', direction: 'desc' }] }],
  preview: {
    select: { period: 'period', current: 'current' },
    prepare: ({ period, current }) => ({ title: `Consejo Directivo ${period}`, subtitle: current ? 'Vigente' : undefined }),
  },
});
