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

/**
 * Lo que falta confirmar antes de publicar, en un solo sitio.
 *
 * El modo borrador los muestra donde corresponde; el día que el dueño cierre
 * cada punto, se quita de aquí y se escribe la cifra real en su componente. La
 * lista se imprime completa en el aviso de borrador para que no se pierda
 * ninguno al apagar el modo.
 */
export const PENDIENTES = [
  'Precios nuevos de los planes, qué incluye cada uno (facturas, usuarios y tiendas), si incluyen IVA y cuánto cuesta el certificado en el plan mensual.',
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
 * Cuando el dueño fije el precio del usuario adicional o del paquete de
 * facturas, se escribe aquí y aparece solo en la página y en la aplicación
 * (la pantalla de `/suscripcion` ya lee los paquetes de la misma lista).
 */
export type Adicional = {
  clave: string;
  nombre: string;
  detalle: string;
  precioCop: number | null;
  desde?: string;
};

export const ADICIONALES: Adicional[] = [
  // Hoy en la lista: extra_store = 50.000 (la tarjeta de Franquicias ya lo dice).
  { clave: 'extra_store', nombre: 'Tienda adicional', detalle: 'Una tienda más en el mismo plan, con su inventario y su caja.', precioCop: 50000 },
  // Hoy la lista los tiene en null: no son vendibles y no se anuncian.
  // Precio del dueño (2026-12-02): 10.000 al mes. Vive en la lista v2 del
  // billing; las suscripciones nuevas lo usan, las viejas solo al renovar.
  { clave: 'extra_user', nombre: 'Usuario adicional', detalle: 'Una persona más atendiendo o administrando.', precioCop: 10000 },
  { clave: 'pack_facturas', nombre: 'Paquete de facturas electrónicas', detalle: 'Facturas extra para el mes, válidas 12 meses; cubren también el exceso ya emitido.', precioCop: null },
];

/** Los que se pueden anunciar: los que tienen precio en la lista vigente. */
export const ADICIONALES_VENDIBLES = ADICIONALES.filter((a) => a.precioCop !== null);

/** Los que faltan por precio, para el aviso del borrador. */
export const ADICIONALES_SIN_PRECIO = ADICIONALES.filter((a) => a.precioCop === null);

const pesos = (cop: number) => '$' + cop.toLocaleString('es-CO');

/** Precio listo para mostrar, o null si no se vende. */
export const precioAdicional = (a: Adicional): string | null => (a.precioCop === null ? null : pesos(a.precioCop));
