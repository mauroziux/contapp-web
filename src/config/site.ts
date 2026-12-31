/**
 * Interruptor de publicación de la landing.
 *
 * `PUBLIC_BORRADOR=0` compila la versión publicable: sin banner de borrador, sin
 * selector de versiones y sin `noindex`. Por defecto sigue en modo borrador,
 * para que el preview y el trabajo local no cambien de comportamiento.
 *
 * Se compila con `PUBLIC_BORRADOR=0 npm run build` (o la variable en el
 * workflow de `v2`). Nada de esto decide el contenido: los textos pendientes
 * siguen viviendo en `PENDIENTES` y solo los cierra el dueño.
 */
export const BORRADOR = import.meta.env.PUBLIC_BORRADOR !== '0';

/**
 * WhatsApp de ventas (el que ya publica el footer hoy). Sobrescribible al
 * compilar con `PUBLIC_WHATSAPP`; una variable vacía cuenta como no definida,
 * porque el workflow la pasa siempre y `?? ` no cae en cadena vacía.
 */
const WHATSAPP_ENV = ((import.meta.env.PUBLIC_WHATSAPP as string | undefined) ?? '').trim();
export const WHATSAPP = WHATSAPP_ENV === '' ? '3145535632' : WHATSAPP_ENV;

/** Número listo para un enlace `wa.me` (solo dígitos, con indicativo de Colombia). */
export const WHATSAPP_LINK = `https://wa.me/57${WHATSAPP.replace(/\D/g, '')}`;

/** Registro con el plan de entrada; la prueba de 15 días empieza ahí. */
export const REGISTRO = 'https://app.contapp.com.co/register?plan=emprendedor&period=monthly';

/**
 * Medición de la publicidad: píxel de Meta y Google Analytics 4.
 *
 * Son identificadores públicos, no claves. Se definen al compilar con
 * `PUBLIC_META_PIXEL_ID` (solo dígitos) y `PUBLIC_GA4_ID` (`G-…`), que el
 * workflow toma de las variables del repositorio. Sin ninguno, la página no
 * muestra el aviso de cookies ni carga nada de terceros. En borrador tampoco:
 * las visitas de revisión no son visitas.
 *
 * Un valor con otro formato detiene la compilación: publicado así no mediría
 * nada y nadie se enteraría.
 */
const idMedicion = (nombre: string, valor: string | undefined, formato: RegExp): string => {
  const id = (valor ?? '').trim();
  if (id !== '' && !formato.test(id)) throw new Error(`${nombre} no tiene el formato esperado: "${id}"`);
  return BORRADOR ? '' : id;
};
export const META_PIXEL_ID = idMedicion('PUBLIC_META_PIXEL_ID', import.meta.env.PUBLIC_META_PIXEL_ID, /^\d{6,20}$/);
export const GA4_ID = idMedicion('PUBLIC_GA4_ID', import.meta.env.PUBLIC_GA4_ID, /^G-[A-Z0-9]{4,20}$/);
export const MIDE = META_PIXEL_ID !== '' || GA4_ID !== '';

/**
 * Lo que falta confirmar antes de publicar, en un solo sitio.
 *
 * El modo borrador los muestra donde corresponde; el día que el dueño cierre
 * cada punto, se quita de aquí y se escribe la cifra real en su componente. La
 * lista se imprime completa en el aviso de borrador para que no se pierda
 * ninguno al apagar el modo.
 */
export const PENDIENTES = [
  'Si los precios de los planes incluyen IVA.',
  'Detalle de «Te montamos la tienda»: qué incluye el montaje y en cuánto tiempo.',
  'Número de WhatsApp de ventas que abrirá el botón de la portada.',
  'Revisión del contador de la copy de facturación electrónica (qué se afirma ante la DIAN).',
] as const;

/**
 * Lo que se puede comprar además del plan, con su precio **real** de la lista
 * que la aplicación cobra hoy (billing_price_lists versión 1). Un precio `null`
 * significa "no se vende todavía": la aplicación rechaza la compra
 * (`PackService::buy`, `PriceList::pack`) y la landing no lo anuncia.
 *
 * Cuando el dueño fije un precio nuevo, se escribe aquí y aparece solo en la
 * página y en la aplicación (la pantalla de `/suscripcion` ya lee los paquetes
 * de la misma lista).
 */
export type Adicional = {
  clave: string;
  nombre: string;
  detalle: string;
  precioCop: number | null;
  desde?: string;
};

export const ADICIONALES: Adicional[] = [
  // Lista v3: extra_store = 50.000 (la tarjeta de Franquicias ya lo dice).
  { clave: 'extra_store', nombre: 'Tienda adicional', detalle: 'Una tienda más en el mismo plan, con su inventario y su caja.', precioCop: 50000 },
  // Precio del dueño (2026-12-02): 10.000 al mes. Vive en las listas v2 y v3 del
  // billing; las suscripciones nuevas lo usan, las viejas solo al renovar.
  { clave: 'extra_user', nombre: 'Usuario adicional', detalle: 'Una persona más atendiendo o administrando.', precioCop: 10000 },
  // Lista v3: 1.000 documentos por 10.000 (10 por factura). Válido 12 meses y
  // cubre también el exceso ya emitido del mes en que se compra.
  { clave: 'pack_facturas', nombre: 'Paquete de facturas electrónicas', detalle: '1.000 facturas extra, válidas 12 meses; cubren también el exceso ya emitido.', precioCop: 10000 },
  // En el plan mensual se cobra aparte; en el anual va incluido. A la empresa le
  // cuesta 59.000 al año (dueño, 2026-12-02).
  { clave: 'certificado', nombre: 'Certificado de firma digital', detalle: 'Un año de firma digital ante la DIAN. Va incluido si pagas el plan anual.', precioCop: 150000 },
];

/** Los que se pueden anunciar: los que tienen precio en la lista vigente. */
export const ADICIONALES_VENDIBLES = ADICIONALES.filter((a) => a.precioCop !== null);

/** Los que faltan por precio, para el aviso del borrador. */
export const ADICIONALES_SIN_PRECIO = ADICIONALES.filter((a) => a.precioCop === null);

const pesos = (cop: number) => '$' + cop.toLocaleString('es-CO');

/** Precio listo para mostrar, o null si no se vende. */
export const precioAdicional = (a: Adicional): string | null => (a.precioCop === null ? null : pesos(a.precioCop));

/** Precios de los planes, tal como los cobra la aplicación hoy (lista v2). Un solo dato para la página y para Schema.org. */
export type Plan = { id: string; nombre: string; para: string; mes: number; anio: number; incluye: string[] };

export const PLANES: Plan[] = [
  { id: 'emprendedor', nombre: 'Emprendedor', para: 'Para empezar con una tienda.', mes: 59000, anio: 590000,
    incluye: ['1 tienda y 2 usuarios', 'Factura electrónica DIAN', 'Caja para Windows y Mac que vende sin internet', 'Hasta 2.000 facturas al mes por tienda, sin costo aparte', 'Certificado de firma digital incluido en el plan anual', 'Soporte por correo'] },
  { id: 'empresarial', nombre: 'Empresarial', para: 'Para crecer con dos tiendas.', mes: 119000, anio: 1190000,
    incluye: ['2 tiendas y 5 usuarios', 'Factura electrónica DIAN', 'Caja para Windows y Mac que vende sin internet', 'Hasta 2.000 facturas al mes por tienda, sin costo aparte', 'Certificado de firma digital incluido en el plan anual', 'Soporte por correo y teléfono'] },
  { id: 'franquicias', nombre: 'Franquicias', para: 'Para varias tiendas.', mes: 179000, anio: 1790000,
    incluye: ['3 tiendas (tienda adicional: $50.000)', 'Usuarios sin límite', 'Factura electrónica DIAN', 'Caja para Windows y Mac que vende sin internet', 'Hasta 2.000 facturas al mes por tienda, sin costo aparte', 'Certificado de firma digital incluido en el plan anual', 'Soporte prioritario'] },
];

/** Preguntas frecuentes: las muestra la página y las lee Schema.org (FAQPage). */
export const FAQ: ReadonlyArray<readonly [string, string]> = [
  ['¿Sirve para una tienda de ropa con muchas tallas y colores?', 'Sí, es para eso. Cada talla y color es una variante con su propio stock, su código de barras y su etiqueta; el punto de venta te pregunta la talla al vender.'],
  ['¿Cada talla y color tiene su propio inventario?', 'Sí. Cada combinación tiene su stock en cada tienda y su propio código de barras.'],
  ['¿Qué impresora necesito para las etiquetas?', 'Imprimes desde el navegador en impresora térmica (50 × 25 mm o 40 × 30 mm) o en hojas carta y A4.'],
  ['Mi proveedor no usa código de barras, ¿qué hago?', 'Contapp le genera uno a cada talla y color, listo para imprimir y escanear.'],
  ['¿Y si un cliente cambia una prenda?', 'Haces una nota crédito. Puedes dejarla como saldo a favor del cliente para su próxima compra.'],
  ['¿Estoy obligado a facturar electrónicamente?', 'Depende de tu negocio. En general lo están los responsables de IVA o de impuesto al consumo y quienes están en el Régimen Simple. Una persona natural no responsable de IVA suele quedar por fuera si cumple todos los requisitos, entre ellos no superar 3.500 UVT de ingresos al año. Confírmalo con tu contador.'],
  ['¿Puedo probarlo antes de pagar?', 'Sí. Al registrarte tienes 15 días de prueba gratis.'],
  ['¿Funciona sin internet?', 'La caja instalada, sí: vendes hasta 24 horas seguidas y las ventas se envían cuando vuelve la conexión. El resto de Contapp (inventario, compras, reportes) se usa desde el navegador y necesita internet.'],
];
