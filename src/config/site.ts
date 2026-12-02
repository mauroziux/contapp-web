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
