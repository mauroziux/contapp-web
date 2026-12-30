/**
 * Revisa el sitio ya compilado (`dist/`) antes de publicarlo: lo que ve Google,
 * no lo que dice el código. Falla si una página quedaría invisible, repetida o
 * con enlaces rotos.
 *
 *   PUBLIC_BORRADOR=0 npm run build && npm run check
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SITIO = 'https://contapp.com.co';
const DIST = process.argv[2] ?? fileURLToPath(new URL('../dist/', import.meta.url));
const fallas = [];
const falla = (ruta, texto) => fallas.push(`${ruta}: ${texto}`);

const entidades = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" };
const texto = (html) => html.replace(/<[^>]+>/g, '').replace(/&(amp|lt|gt|quot|#39);/g, (_, e) => entidades[e]).replace(/\s+/g, ' ').trim();
const uno = (html, patron) => html.match(patron)?.[1];

const paginas = new Map();
for (const archivo of readdirSync(DIST, { recursive: true }).map(String).filter((f) => f.endsWith('.html'))) {
  const ruta = '/' + archivo.replaceAll('\\', '/').replace(/index\.html$/, '');
  paginas.set(ruta, readFileSync(join(DIST, archivo), 'utf8'));
}

const noindex = (html) => /<meta name="robots" content="[^"]*noindex/.test(html);
const ids = (html) => new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));

// Sin 404.html, Cloudflare Pages responde el inicio con un 200 en cualquier dirección.
if (!paginas.has('/404.html')) falla('/404.html', 'falta: toda dirección inventada respondería como el inicio');
else if (!noindex(paginas.get('/404.html'))) falla('/404.html', 'debe llevar noindex');

const sitemap = [...readFileSync(join(DIST, 'sitemap.xml'), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
for (const loc of sitemap) {
  const html = paginas.get(loc.replace(SITIO, ''));
  if (!html) falla(loc, 'está en el sitemap y no existe');
  else if (noindex(html)) falla(loc, 'está en el sitemap y lleva noindex');
}

const titulos = new Map();
const descripciones = new Map();
for (const [ruta, html] of paginas) {
  for (const [, href] of html.matchAll(/<(?:a|link)\b[^>]*\shref="([^"]+)"/g)) {
    if (!/^[/#]/.test(href) || href.startsWith('//')) continue;
    const [camino, ancla] = href.split('#');
    const destino = camino === '' ? html : paginas.get(camino);
    if (!destino && !existsSync(join(DIST, camino))) falla(ruta, `enlace roto: ${href}`);
    else if (ancla && destino && !ids(destino).has(ancla)) falla(ruta, `enlace a una sección que no existe: ${href}`);
  }
  for (const [img] of html.matchAll(/<img\b[^>]*>/g)) {
    const src = uno(img, /\ssrc="([^"]+)"/);
    if (src?.startsWith('/') && !existsSync(join(DIST, src))) falla(ruta, `imagen que no existe: ${src}`);
    if (!/\salt(=|\s|>)/.test(img)) falla(ruta, `imagen sin alt: ${src}`);
  }
  if (noindex(html)) continue;

  const url = SITIO + ruta;
  if (uno(html, /<link rel="canonical" href="([^"]+)"/) !== url) falla(ruta, `el canonical no es ${url}`);

  const titulo = texto(uno(html, /<title>([^<]*)<\/title>/) ?? '');
  const descripcion = texto(uno(html, /<meta name="description" content="([^"]*)"/) ?? '');
  if (titulo.length < 10 || titulo.length > 60) falla(ruta, `título de ${titulo.length} letras (10 a 60): ${titulo}`);
  if (descripcion.length < 50 || descripcion.length > 160) falla(ruta, `descripción de ${descripcion.length} letras (50 a 160)`);
  for (const [vistos, valor, que] of [[titulos, titulo, 'título'], [descripciones, descripcion, 'descripción']]) {
    if (vistos.has(valor)) falla(ruta, `${que} igual al de ${vistos.get(valor)}`);
    vistos.set(valor, ruta);
  }

  const h1 = [...html.matchAll(/<h1\b/g)].length;
  if (h1 !== 1) falla(ruta, `tiene ${h1} títulos h1; debe tener uno`);

  // Las páginas de contenido llevan datos estructurados y van en el sitemap; las legales, no.
  const json = uno(html, /<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  if (!json) {
    if (sitemap.includes(url)) falla(ruta, 'está en el sitemap y no tiene datos estructurados');
    continue;
  }
  if (!sitemap.includes(url)) falla(ruta, 'falta en public/sitemap.xml');
  const visible = texto(html.replace(/<(script|style)\b[\s\S]*?<\/\1>/g, ''));
  const faq = JSON.parse(json)['@graph'].find((n) => n['@type'] === 'FAQPage');
  for (const q of faq?.mainEntity ?? []) {
    if (!visible.includes(texto(q.name)) || !visible.includes(texto(q.acceptedAnswer.text))) falla(ruta, `pregunta en los datos y no en la página: ${q.name}`);
  }
}

if (fallas.length > 0) {
  console.error(`Revisión de SEO: ${fallas.length} fallas\n- ${fallas.join('\n- ')}`);
  process.exit(1);
}
console.log(`Revisión de SEO: ${paginas.size} páginas, ${sitemap.length} en el sitemap, sin fallas`);
