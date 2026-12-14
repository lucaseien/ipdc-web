import type { StructureResolver } from 'sanity/structure';

export const structure: StructureResolver = (S) =>
  S.list()
    .title('Contenido')
    .items([
      S.documentTypeListItem('post').title('Blog'),
      S.documentTypeListItem('articulo').title('Artículos'),
      S.documentTypeListItem('evento').title('Eventos'),
      S.divider(),
      S.documentTypeListItem('persona').title('Personas'),
      S.documentTypeListItem('consejoDirectivo').title('Consejos Directivos'),
    ]);
