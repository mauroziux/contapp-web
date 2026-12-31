/**
 * Datos estructurados para buscadores (Schema.org). Salen de las mismas cifras
 * y textos que muestra la página: si cambia un plan o una pregunta, cambian aquí.
 *
 * Lo que Google realmente lee (Search Central, "Software app", verificado
 * 2026-12-02): `offers.price` y `offers.priceCurrency` van DIRECTO en el Offer;
 * un PriceSpecification anidado no cuenta. El rich result de "Software app"
 * exige además aggregateRating o review, y Contapp no tiene calificaciones
 * publicadas: inventarlas viola las políticas, así que aquí no se declara.
 *
 * FAQPage se conserva como semántica para motores con IA; Google retiró su rich
 * result en mayo de 2026.
 */
import { PLANES } from './site';

export const SITIO = 'https://contapp.com.co';

export type Pregunta = readonly [pregunta: string, respuesta: string];

const ORGANIZACION = { '@id': `${SITIO}/#organization` };

const ofertas = PLANES.map((p) => ({
  '@type': 'Offer',
  name: `Plan ${p.nombre} (mensual)`,
  description: p.para,
  price: p.mes,
  priceCurrency: 'COP',
  availability: 'https://schema.org/InStock',
  areaServed: 'CO',
  url: `${SITIO}/#planes`,
  priceSpecification: { '@type': 'UnitPriceSpecification', price: p.mes, priceCurrency: 'COP', unitCode: 'MON', valueAddedTaxIncluded: false },
}));

/** Quién es Contapp y qué sitio es este: va en todas las páginas. */
const comunes = [
  {
    '@type': 'Organization',
    ...ORGANIZACION,
    name: 'Contapp',
    url: `${SITIO}/`,
    logo: `${SITIO}/favicons/apple-touch-icon.png`,
    description: 'Sistema POS para tiendas de ropa y calzado en Colombia.',
    email: 'ventas@contapp.com.co',
    telephone: '+57-314-553-5632',
    address: { '@type': 'PostalAddress', addressLocality: 'Armenia', addressRegion: 'Quindío', addressCountry: 'CO' },
    contactPoint: { '@type': 'ContactPoint', contactType: 'sales', email: 'ventas@contapp.com.co', telephone: '+57-314-553-5632', availableLanguage: 'es' },
    sameAs: ['https://app.contapp.com.co/'],
  },
  {
    '@type': 'WebSite',
    '@id': `${SITIO}/#website`,
    url: `${SITIO}/`,
    name: 'Contapp',
    inLanguage: 'es-CO',
    publisher: ORGANIZACION,
  },
];

const preguntas = (url: string, faq: ReadonlyArray<Pregunta>) => ({
  '@type': 'FAQPage',
  '@id': `${url}#faq`,
  inLanguage: 'es-CO',
  mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
});

const migas = (...pasos: ReadonlyArray<readonly [nombre: string, url: string]>) => ({
  '@type': 'BreadcrumbList',
  itemListElement: pasos.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })),
});

const grafo = (...nodos: object[]) => ({ '@context': 'https://schema.org', '@graph': [...comunes, ...nodos] });

export const esquemaInicio = (faq: ReadonlyArray<Pregunta>) => grafo(
  {
    // SoftwareApplication es el tipo que Google documenta para "Software app";
    // WebApplication es su subtipo. Se usa el que Google lee.
    '@type': 'SoftwareApplication',
    '@id': `${SITIO}/#app`,
    name: 'Contapp',
    applicationCategory: 'BusinessApplication',
    applicationSubCategory: 'Point of sale software',
    operatingSystem: 'Web',
    browserRequirements: 'Requires JavaScript',
    url: `${SITIO}/`,
    inLanguage: 'es-CO',
    description: 'Sistema POS para tiendas de ropa y calzado en Colombia: inventario por talla y color en cada tienda, etiquetas con código de barras y facturación electrónica DIAN desde la misma venta.',
    screenshot: `${SITIO}/capturas/pos.jpg`,
    publisher: ORGANIZACION,
    offers: ofertas,
    featureList: [
      'Inventario por talla y color en cada tienda',
      'Etiquetas con código de barras por talla y color',
      'Facturación electrónica DIAN desde la venta',
      'Traslados de inventario entre tiendas',
      'Notas crédito electrónicas',
    ],
  },
  {
    '@type': 'Product',
    '@id': `${SITIO}/#planes`,
    name: 'Contapp: planes para tiendas de ropa y calzado',
    description: 'Sistema POS con inventario por talla y color, etiquetas y factura electrónica DIAN, desde $59.000 al mes.',
    brand: ORGANIZACION,
    offers: ofertas,
  },
  preguntas(`${SITIO}/`, faq),
  migas(['Contapp', `${SITIO}/`]),
);

/** Un video publicado en la misma página. `dura` en segundos. */
type Video = { nombre: string; archivo: string; miniatura: string; fecha: string; dura: number };

/** Una página para un tipo de tienda. El producto y sus precios se describen en el inicio. */
export const esquemaPagina = (p: { ruta: string; nombre: string; titulo: string; descripcion: string; faq: ReadonlyArray<Pregunta>; video?: Video }) => {
  const url = SITIO + p.ruta;
  return grafo(
    {
      '@type': 'WebPage',
      '@id': `${url}#webpage`,
      url,
      name: p.titulo,
      description: p.descripcion,
      inLanguage: 'es-CO',
      isPartOf: { '@id': `${SITIO}/#website` },
      about: { '@id': `${SITIO}/#app` },
      publisher: ORGANIZACION,
    },
    ...(p.video ? [{
      '@type': 'VideoObject',
      name: p.video.nombre,
      description: p.descripcion,
      thumbnailUrl: SITIO + p.video.miniatura,
      contentUrl: SITIO + p.video.archivo,
      uploadDate: p.video.fecha,
      duration: `PT${p.video.dura}S`,
      inLanguage: 'es-CO',
      publisher: ORGANIZACION,
    }] : []),
    preguntas(url, p.faq),
    migas(['Contapp', `${SITIO}/`], [p.nombre, url]),
  );
};
