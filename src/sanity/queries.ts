import { defineQuery } from 'next-sanity';

/** Imagen con lo que necesita <Image> de Next. */
const IMAGE = `{ "src": asset->url, "width": asset->metadata.dimensions.width, "height": asset->metadata.dimensions.height, alt }`;

/** Campos comunes a las entradas del blog y los artículos. */
const ARTICLE_FIELDS = `
  _id,
  "slug": slug.current,
  title,
  description,
  date,
  "authors": coalesce(authors, []),
  "authorPhoto": authorPhoto${IMAGE},
  "cover": cover${IMAGE}
`;

const POST_FIELDS = `${ARTICLE_FIELDS}, category`;

export const POSTS_QUERY = defineQuery(`
  *[_type == "post" && defined(slug.current)] | order(date desc, _createdAt desc) {${POST_FIELDS}}
`);

export const POST_QUERY = defineQuery(`
  *[_type == "post" && slug.current == $slug][0] {${POST_FIELDS},
    body[]{ ..., _type == "imagen" => { ..., "image": @${IMAGE} } }
  }
`);

export const ARTICULOS_QUERY = defineQuery(`
  *[_type == "articulo" && defined(slug.current)] | order(date desc, _createdAt desc) {${ARTICLE_FIELDS}}
`);

export const ARTICULO_QUERY = defineQuery(`
  *[_type == "articulo" && slug.current == $slug][0] {${ARTICLE_FIELDS},
    body[]{ ..., _type == "imagen" => { ..., "image": @${IMAGE} } }
  }
`);

const EVENT_FIELDS = `
  _id,
  "slug": slug.current,
  title,
  description,
  startDate,
  endDate,
  location,
  address,
  modality,
  registrationUrl,
  "cover": cover${IMAGE}
`;

export const EVENTS_QUERY = defineQuery(`
  *[_type == "evento" && defined(slug.current)] | order(startDate desc) {${EVENT_FIELDS}}
`);

export const EVENT_QUERY = defineQuery(`
  *[_type == "evento" && slug.current == $slug][0] {${EVENT_FIELDS},
    body[]{ ..., _type == "imagen" => { ..., "image": @${IMAGE} } },
    "videos": coalesce(videos[]{ _key, youtubeId, title, "poster": poster${IMAGE} }, []),
    "partners": coalesce(partners[]{ _key, group, name, url, "logo": logo${IMAGE} }, [])
  }
`);

export const CONSEJOS_QUERY = defineQuery(`
  *[_type == "consejoDirectivo"] | order(period desc) {
    _id,
    period,
    "current": coalesce(current, false),
    "members": coalesce(members[defined(persona)]{
      _key,
      role,
      "persona": persona->{ _id, name, listName, "memoriam": coalesce(memoriam, false), "photo": photo${IMAGE} }
    }, [])
  }
`);
